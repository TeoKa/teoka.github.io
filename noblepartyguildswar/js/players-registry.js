/** Nomi pubblici: la chiave è SEMPRE il valore Player di risultati.csv.
 * Nuovi iscritti senza risultati: aggiungerli qui con classe e nome completo.
 * I giocatori presenti soltanto nel CSV vengono comunque mostrati.
 */
export const PLAYER_REGISTRY = {
  Noble: { fullName: 'NobleBrassMan', class: 'Leader' },
  Karmic: { fullName: 'KarmicScroll', class: 'Leader' },
  Swine: { fullName: 'SensibleSwine', class: 'Leader' },
  Baudo: { fullName: 'Rambaudo', class: 'Leader' },
  Copter: { fullName: 'Hernicopter', class: 'Leader' },
  Drius: { fullName: 'Drius', class: 'Leader' },
  Colt: { fullName: 'SlickColt', class: 'Leader' },
  Puffo: { fullName: 'PuffoKiller', class: 'Leader' },
  Trimrex: { fullName: 'TrimRex', class: 'Leader' },
  DeadRick: { fullName: 'DeadRick', class: 'Leader' },
  Pino: { fullName: 'Pino’s Carrot', class: 'Mercenario' },
  Sootz: { fullName: 'Sootz', class: 'Mercenario' },
  Tigrozzo: { fullName: 'Tigrozzo', class: 'Mercenario' },
  Ifrid: { fullName: 'Ifrid', class: 'Mercenario' },
  WC: { fullName: 'Flying WC', class: 'Mercenario' },
  Glimpse: { fullName: 'Glimpse of Nature', class: 'Mercenario' },
  Penny: { fullName: 'Pennywise', class: 'Mercenario' },
  Joemoo: { fullName: 'Joe Moo', class: 'Mercenario' },
  Bibobio: { fullName: 'Bibobio', class: 'Mercenario' },
  Clavuss: { fullName: 'Clavuss', class: 'Mercenario' },
  Apocal: { fullName: 'Apocal', class: 'Mercenario' },
  Stokes: { fullName: 'Aerostokes', class: 'Mercenario' },
  Skate: { fullName: 'Deferent Skate', class: 'Mercenario' },
  SoCrem: { fullName: 'SoCrem', class: 'Mercenario' },
  Khan: { fullName: 'Sandyokhan', class: 'Mercenario' },
  Spartan: { fullName: 'Spartan93', class: 'Mercenario' },
  Patrifu: { fullName: 'Patrifu', class: 'Mercenario' },
  Gigatzu: { fullName: 'GigatzuMuiri', class: 'Mercenario' },
  Svezio: { fullName: 'Svezio91', class: 'Mercenario' },
};

export const playerFullName = shortName => PLAYER_REGISTRY[shortName]?.fullName ?? shortName;
