import styles from "./Footer.module.scss";
import Logo from "../../components/Logo/Logo.tsx";
import PracticalInfo from "../../components/PracticalInfo/PracticalInfo.tsx";
import Nav from "../../components/Nav/Nav.tsx";
import { practicalInfoItems } from "../../data/temporaryDataTest/tempData.ts";
import { careItems } from "../../data/temporaryDataTest/tempData.ts";
import Legal from "../../components/Legal/Legal.tsx";

type FooterVariant = "full" | "compact";

interface FooterProps {
  variant?: FooterVariant;
}

export default function Footer({ variant = "full" }: FooterProps) {
  return (
    <footer className={`${styles.footer} ${styles[variant]}`}>
      <div>
        <Logo variant="white"></Logo>
        <p>Des soins infirmiers de proximité, avec écoute et bienveillance.</p>
      </div>
      <hr />
      <PracticalInfo items={practicalInfoItems} />
      <hr />
      <div className={styles.footerNav}>
        <div>
          <h3>Navigation</h3>
          <Nav variant="footer"></Nav>
        </div>
        <div>
          <h3>Nos soins</h3>
          <Nav variant="footer" items={careItems}></Nav>
        </div>
      </div>
      <hr />
      <Legal></Legal>
    </footer>
  );
}
