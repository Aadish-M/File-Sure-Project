import { formatCapital, formatDate } from '../lib/format'

export default function CompanyCard({ company }) {
  return (
    <li className="card">
      <div className="card-name">
        <h2>{company.name}</h2>
        <p className="muted">{company.company_number}</p>
        {company.old_name && (
          <p className="old">
            {company.matchedOldName ? 'Matched old name: ' : 'Previously: '}
            {company.matchedOldName ? <mark>{company.old_name}</mark> : company.old_name}
          </p>
        )}
      </div>
      <dl>
        <div><dt>State</dt><dd>{company.state}</dd></div>
        <div><dt>Incorporated</dt><dd>{formatDate(company.incorporated)}</dd></div>
        <div><dt>Paid-up capital</dt><dd>{formatCapital(company.paid_up_capital_inr)}</dd></div>
      </dl>
      <span className={`badge ${company.status.toLowerCase().replaceAll(' ', '-')}`}>
        {company.status}
      </span>
    </li>
  )
}
