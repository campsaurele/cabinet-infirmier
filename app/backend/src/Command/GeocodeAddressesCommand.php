<?php

namespace App\Command;

use App\Repository\AddressRepository;
use App\Service\OpenRouteService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;

#[AsCommand(
    name: 'app:geocode-addresses',
    description: 'Géocode les adresses sans coordonnées GPS'
)]
class GeocodeAddressesCommand extends Command
{
    public function __construct(
        private AddressRepository $addressRepository,
        private OpenRouteService $openRouteService,
        private EntityManagerInterface $entityManager
    ) {
        parent::__construct();
    }

    protected function execute(
        InputInterface $input,
        OutputInterface $output
    ): int {
        $addresses = $this->addressRepository
            ->createQueryBuilder('a')
            ->where('a.latitude IS NULL')
            ->orWhere('a.longitude IS NULL')
            ->getQuery()
            ->getResult();

        foreach ($addresses as $address) {
            try {
                $coordinates = $this->openRouteService->geocode($address);

                if ($coordinates === null) {
                    $output->writeln('Adresse non trouvée.');
                    continue;
                }

                $address->setLatitude($coordinates['latitude']);
                $address->setLongitude($coordinates['longitude']);

                $output->writeln('Adresse géocodée.');

            } catch (ExceptionInterface $exception) {

                $output->writeln($exception->getMessage());

            }
        }

        $this->entityManager->flush();

        return Command::SUCCESS;
    }
}
