/**
 * Structured device information.
 * Every `text`, `label` and `description` below MUST be an exact substring of
 * the Master field named in `from` (enforced by scripts/verify-content.mjs).
 * Only information the Master provides is listed. Withheld/pending items
 * (V-01 pairing, V-02 Thermo-Sonic modes, V-03 NIR row, V-04 certifications)
 * are intentionally absent here — see data/verification/.
 */
export const deviceSpecs = {
  'luster-centurion-led-pro-5-0': {
    technology: [
      { text: '8 wavelengths', from: 'enhancedBenefits' },
      { text: 'LED & NIR', from: 'enhancedBenefits' },
      { text: 'InstaSkin Pro AI Software', from: 'enhancedBenefits' },
      { text: 'wireless, modern, and simplified control', from: 'enhancedBenefits' },
      { text: '100% Medical Grade Silicone', from: 'enhancedBenefits' },
      { text: 'Non-marking with eye protection', from: 'enhancedBenefits' },
    ],
  },
  'luster-hair-growth-omega-5-0': {
    technology: [
      { text: 'LLLT-LED SYSTEM WITH 352 DIODES', from: 'enhancedBenefits' },
      { text: '650nm Red + 850nm NIR', from: 'enhancedBenefits' },
      { text: '100% Bluetooth Wireless for Music', from: 'enhancedBenefits' },
      { text: 'AI software for 95% medical accuracy scalp diagnosis', from: 'enhancedBenefits' },
      { text: 'antibacterial medical-grade silicone', from: 'enhancedBenefits' },
    ],
  },
  'luster-korean-mask': {
    technology: [
      { text: '1,064 LED LIGHTS', from: 'enhancedBenefits' },
      { text: '7 WAVELENGTHS FOR 7 TARGETED SOLUTIONS', from: 'enhancedBenefits' },
      { text: 'OPHTHALMOLOGICALLY COMPATIBLE', from: 'enhancedBenefits' },
    ],
  },
  'luster-led-neck-and-chin-mask': {
    technology: [
      { text: '100% Wireless', from: 'enhancedBenefits' },
      { text: 'portable', from: 'enhancedBenefits' },
      { text: 'multifunction', from: 'enhancedBenefits' },
    ],
    modes: [
      { label: 'CHIN MODE', description: 'slimming the chin and face', from: 'applicationSecret' },
      { label: 'NECK & DÉCOLLETÉ MODE', description: 'anti-aging treatment on the neck and décolleté', from: 'applicationSecret' },
    ],
  },
  'luster-tech-eye-mask': {
    technology: [
      { text: 'Microstimulation / EMS', from: 'enhancedBenefits' },
      { text: 'Red LED Light', from: 'enhancedBenefits' },
      { text: 'Customizable', from: 'enhancedBenefits' },
    ],
  },
  'luster-thermo-sonic-2-0': {
    technology: [
      { text: '3-in-1 device', from: 'enhancedBenefits' },
      { text: '42°C Thermal Technology', from: 'enhancedBenefits' },
      { text: 'Sonic Vibration', from: 'enhancedBenefits' },
      { text: 'multifunctional', from: 'enhancedBenefits' },
    ],
    // modes: pending — V-02 (UNIC mode names)
  },
  'luster-tech-body-slim-x4': {
    technology: [
      { text: 'LED', from: 'enhancedBenefits' },
      { text: 'EMS', from: 'enhancedBenefits' },
      { text: 'RF', from: 'enhancedBenefits' },
      { text: 'Slim', from: 'enhancedBenefits' },
    ],
    modes: [
      { label: 'toning', from: 'applicationSecret' },
      { label: 'fat burning', from: 'applicationSecret' },
      { label: 'cellulite reduction', from: 'applicationSecret' },
      { label: 'all-in-one treatment', from: 'applicationSecret' },
    ],
    // recommendedProducts: pending — V-01 (UNIC gel reference)
  },
};
