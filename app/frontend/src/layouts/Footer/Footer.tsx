import styles from "./Footer.module.scss";
import Logo from "../../components/Logo/Logo.tsx";
import PracticalInfo from "../../components/PracticalInfo/PracticalInfo.tsx";
import Nav from "../../components/Nav/Nav.tsx";
import { practicalInfoItems } from "../../data/temporaryDataTest/tempData.ts";
import { careItems } from "../../data/temporaryDataTest/tempData.ts";
import Legal from "../../components/Legal/Legal.tsx";
import Button from "../../components/Button/Button.tsx";
import phoneIcon from "../../assets/images/icons/phone.svg";
import { navItems } from "../../data/temporaryDataTest/tempData.ts";

const compactNavItems = navItems
  .filter((item) => item.href !== "/contact")
  .map((item) => (item.href === "/team" ? { ...item, name: "Équipe" } : item));

const careNavItems = careItems.map((item) => ({
  name: item.title,
  href: item.href,
}));

type FooterVariant = "full" | "compact";

interface FooterProps {
  variant?: FooterVariant;
}

export default function Footer({ variant = "full" }: FooterProps) {
  // Grouped info id 1 & 2
  const practicalSummary = practicalInfoItems
    .filter((item) => item.id === 1 || item.id === 2)
    .map((item) => item.description)
    .join(" · ");
  // Get info Phone to turn it into a button
  const phone = practicalInfoItems.find((item) => item.id === 3);

  // Clean phone description to get only phone number with regex - used for href
  const phoneNumber = phone?.description.replace(/[^\d+]/g, "");

  return (
    <footer className={`${styles.footer} ${styles[variant]}`}>
      {variant === "compact" && (
        <div className={styles.compactContent}>
          <Logo variant="white" />
          <p>{practicalSummary}</p>
          {phone && (
            <div className={styles.compactPhone}>
              <Button
                variant="outline"
                href={`tel:${phoneNumber}`}
                ariaLabel={`Appeler le cabinet au ${phone.description}`}
              >
                <img src={phoneIcon} alt="" width="24" height="24" />
                {phone.description}
              </Button>
            </div>
          )}
          <Nav variant="footerCompact" items={compactNavItems} />
        </div>
      )}
      <div className={styles.footerContent}>
        <div>
          <Logo variant="white" />
          <p>
            Des soins infirmiers de proximité, avec écoute et bienveillance.
          </p>
        </div>

        <PracticalInfo items={practicalInfoItems} />

        <div className={styles.footerNav}>
          <div>
            <h3>Navigation</h3>
            <Nav variant="footer"></Nav>
          </div>
          <div>
            <h3>Nos soins</h3>
            <Nav variant="footer" items={careNavItems}></Nav>
          </div>
        </div>
      </div>
      <div className={styles.legal}>
        <Legal variant={variant} />
      </div>
    </footer>
  );
}
