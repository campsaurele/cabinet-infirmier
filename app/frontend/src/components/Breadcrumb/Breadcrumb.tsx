import { useLocation } from "react-router";
import { navAdmin } from "../../data/temporaryDataTest/tempData";
import { Link } from "react-router";
import styles from "./Breadcrumb.module.scss";

export default function Breadcrumb() {
  // get pathname
  const { pathname } = useLocation();

  // separate parents and childrens to create 1 table
  const navigationItems = navAdmin.flatMap((item) => [
    item,
    ...(item.children ?? []),
  ]);

  // create another tab with pathname without / and that is not empty
  const segments = pathname.split("/").filter(Boolean);

  // create breadcrumbs objects tab based on matching href from navigationsItems and an href const created.
  const breadcrumbs = segments
    .map((_, index) => {
      // create href tab based on segments
      const href = "/" + segments.slice(0, index + 1).join("/");
      // return objects from navigations where the href match the const href reassemble with slice and join.
      return navigationItems.find((item) => item.href === href);
    })
    .filter((item) => item !== undefined);

  return (
    <nav className={styles.breadcrumb} aria-label="Fil d'Ariane">
      <ol>
        {breadcrumbs.map((item, index) => {
          const isCurrentPage = item.href === pathname;

          return (
            <li key={item.href}>
              {index > 0 && <span aria-hidden="true">&gt;</span>}

              {isCurrentPage ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link to={item.href}>{item.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
