import type { Supermarket } from '../types'
import consumLogo from '../assets/logos/consum-logo.png'
import mercadonaLogo from '../assets/logos/mercadona-logo.png'
import ametllerLogo from '../assets/logos/ametller-logo.png'

export const supermarkets: Supermarket[] = [
  { id: 'consum', name: 'Consum', logo: consumLogo },
  { id: 'mercadona', name: 'Mercadona', logo: mercadonaLogo },
  { id: 'ametller', name: 'Ametller', logo: ametllerLogo },
]
