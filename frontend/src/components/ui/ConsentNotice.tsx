import { Link } from 'react-router'
import '../../assets/css/ui.css'

export function ConsentNotice({ purpose }: { purpose: string }) {
  return (
    <p className="consent-notice">
      Les informations saisies servent uniquement à {purpose}. Elles ne sont ni vendues ni cédées à
      des tiers. Vous pouvez exercer vos droits d’accès, de rectification et d’effacement à tout
      moment. Consultez les{' '}
      <Link
        to="/mentions-legales#donnees"
        target="_blank"
        rel="noopener noreferrer"
        className="text-link"
      >
        mentions légales (nouvel onglet)
      </Link>
      .
    </p>
  )
}
