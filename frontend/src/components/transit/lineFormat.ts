/** La Municipalidad manda las empresas en mayúsculas ("ROSARIO BUS"): se muestran "Rosario Bus". */
export function formatCompany(company: string): string {
  return company
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
