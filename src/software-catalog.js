// software-catalog.js
// Add, edit, or remove entries here. See CATALOG.md for the full field reference.
//
// downloadType options:
//   'direct' → RaceReady downloads the .exe and runs it silently
//   'page'   → opens the vendor download page in the browser
//
// icon options:
//   'https://…'  → image URL
//   '📊'         → emoji
//   null         → no icon, shows the first letter of the vendor name

window.SOFTWARE_CATALOG = [

  {
    id:           'msd-view',
    name:         'MSD View',
    vendor:       'MSD',
    category:     'Ignition',
    description:  'Analyze and review data captured by MSD ignition controllers.',
    downloadType: 'direct',
    downloadUrl:  'https://documents.holley.com/msdview-4.5.8.exe',
    filename:     'msdview-4.5.8.exe',
    silentArgs:   ['/S'],
    pageUrl:      'https://www.holley.com/support/resources/#Ignition',
    icon:         'https://images.msdignition.com/67e1cbc2960c7b2769eb2d498cd4700913803562.png',
    tags:         ['Ignition', 'MSD'],
    popular:      true,
  },

  {
    id:           'racepak-datalink-ii',
    name:         'DataLink II',
    vendor:       'Racepak',
    category:     'Data Logging',
    description:  'Download and analyze data from Racepak IQ3, V300SD, and SmartWire systems.',
    downloadType: 'direct',
    downloadUrl:  'https://downloads.racepds.com/DataLinkII_v4.9.0.exe',
    filename:     'DataLinkII_v4.9.0.exe',
    silentArgs:   ['/S'],
    pageUrl:      'https://racepds.com/pages/downloads',
    icon:         null,
    tags:         ['Data Logging', 'Racepak'],
    popular:      true,
  },

  {
    id:           'holley-efi',
    name:         'Holley EFI',
    vendor:       'Holley',
    category:     'EFI Tuning',
    description:  'Tune HP EFI and Dominator EFI systems. Edit fuel and spark maps, configure inputs/outputs, and review datalogs.',
    downloadType: 'direct',
    downloadUrl:  'https://documents.holley.com/techlibrary_hefi_v6.0.400_setup.exe',
    filename:     'techlibrary_hefi_v6.0.400_setup.exe',
    silentArgs:   ['/S'],
    pageUrl:      'https://www.holley.com/support/fuel_injection/hp_and_dominator_efi/',
    icon:         null,
    tags:         ['EFI', 'Holley'],
    popular:      true,
  },

]
