<?php

namespace App\Tests\Controller;

use App\Controller\CareRoundController;
use App\Entity\Address;
use App\Entity\CareRound;
use App\Entity\Patient;
use App\Entity\Visit;
use App\Repository\CareRoundRepository;
use App\Repository\VisitRepository;
use App\Service\CareRoundOptimizer;
use App\Service\OpenRouteService;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;
use Symfony\Component\DependencyInjection\Container;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

final class CareRoundOptimizationTest extends TestCase
{
    private function fixture(): array
    {
        $round = (new CareRound())->setName('Tournee du matin')->setFirstVisitTime(new \DateTimeImmutable('08:00'));
        $patient = (new Patient())->setFirstName('Test')->setLastName('Patient');
        $address = (new Address())->setAdressLine('Rue test')->setCity('Test')->setZipCode('33000')->setLatitude(44.0)->setLongitude(0.0);
        $visits = [];
        foreach (['fixed', 'flexible', 'flexible', 'fixed'] as $index => $mode) {
            $visit = (new Visit())->setCareRound($round)->setPatient($patient)->setAddress($address)->setPosition($index + 1)->setPositionMode($mode);
            (new \ReflectionProperty(Visit::class, 'id'))->setValue($visit, $index + 1);
            $visits[] = $visit;
        }
        $controller = new CareRoundController();
        $controller->setContainer(new Container());
        $session = new Session(new MockArraySessionStorage());

        return [$controller, $round, $visits, $session];
    }

    public function testPreviewDoesNotChangePositionsAndUsesProposedNumbers(): void
    {
        [$controller, $round, $visits, $session] = $this->fixture();
        $rounds = $this->createStub(CareRoundRepository::class);
        $rounds->method('find')->willReturn($round);
        $repository = $this->createStub(VisitRepository::class);
        $repository->method('findWithCares')->willReturn($visits);
        $optimizer = $this->createStub(CareRoundOptimizer::class);
        $optimizer->method('optimize')->willReturn([
            'visits' => [$visits[0], $visits[2], $visits[1], $visits[3]],
            'originalTravelSeconds' => 600.0,
            'optimizedTravelSeconds' => 300.0,
        ]);
        $ors = $this->createMock(OpenRouteService::class);
        $ors->expects(self::exactly(2))->method('getDirections')->willReturn(['type' => 'FeatureCollection', 'features' => []]);
        $request = Request::create('/', 'POST');
        $request->setSession($session);
        $response = $controller->proposeOptimization(1, $request, $rounds, $repository, $optimizer, $ors);
        $data = json_decode($response->getContent(), true);
        self::assertSame(200, $response->getStatusCode());
        self::assertSame([1, 3, 2, 4], array_column($data['after']['visits'], 'id'));
        self::assertSame([1, 2, 3, 4], array_column($data['after']['visits'], 'position'));
        self::assertSame([1, 2, 3, 4], array_map(fn (Visit $visit) => $visit->getPosition(), $visits));
        self::assertSame($data['token'], $session->get('round_optimization_1')['token']);
    }

    public function testApplyUsesTemporaryPositionsAndRejectsChangedSnapshot(): void
    {
        [$controller, $round, $visits, $session] = $this->fixture();
        $snapshotMethod = new \ReflectionMethod(CareRoundController::class, 'roundSnapshot');
        $snapshot = $snapshotMethod->invoke($controller, $round, $visits);
        $session->set('round_optimization_1', ['token' => 'test', 'snapshot' => $snapshot, 'visitIds' => [1, 3, 2, 4], 'improved' => true]);
        $request = Request::create('/', 'PATCH', server: ['CONTENT_TYPE' => 'application/json'], content: '{"token":"test"}');
        $request->setSession($session);
        $repository = $this->createStub(VisitRepository::class);
        $repository->method('findWithCares')->willReturn($visits);
        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('find')->willReturn($round);
        $em->method('wrapInTransaction')->willReturnCallback(fn (callable $work) => $work($em));
        $em->expects(self::once())->method('flush')->willReturnCallback(function () use ($visits): void {
            self::assertSame([5, 6, 7, 8], array_map(fn (Visit $visit) => $visit->getPosition(), $visits));
        });
        self::assertSame(200, $controller->applyOptimization(1, $request, $em, $repository)->getStatusCode());
        self::assertSame([1, 3, 2, 4], array_map(fn (Visit $visit) => $visit->getPosition(), $visits));
        self::assertFalse($session->has('round_optimization_1'));

        // The old proposal cannot overwrite a tour changed since the preview.
        $session->set('round_optimization_1', ['token' => 'test', 'snapshot' => $snapshot, 'visitIds' => [1, 3, 2, 4], 'improved' => true]);
        self::assertSame(409, $controller->applyOptimization(1, $request, $em, $repository)->getStatusCode());
    }

    public function testApplyRejectsUnknownTokenBeforeTransaction(): void
    {
        [$controller, , , $session] = $this->fixture();
        $request = Request::create('/', 'PATCH', server: ['CONTENT_TYPE' => 'application/json'], content: '{"token":"unknown"}');
        $request->setSession($session);
        $em = $this->createMock(EntityManagerInterface::class);
        $em->expects(self::never())->method('wrapInTransaction');
        self::assertSame(409, $controller->applyOptimization(1, $request, $em, $this->createStub(VisitRepository::class))->getStatusCode());
    }
}
