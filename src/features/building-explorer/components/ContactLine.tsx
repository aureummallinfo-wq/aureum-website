import { SITE } from '@/lib/site';
import { SALES_CONTACT } from '../experience-data';
import styles from './BuildingExplorer.module.css';

/** The named contact shown to customers, with call and email links. */
export function ContactLine() {
  return (
    <p className={styles.contactLine}>
      <span>{SALES_CONTACT.name}, {SALES_CONTACT.role}</span>
      <a href={`tel:${SITE.phoneE164}`}>{SALES_CONTACT.phone}</a>
      <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
    </p>
  );
}
