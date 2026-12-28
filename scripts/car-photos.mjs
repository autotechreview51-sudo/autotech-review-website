// Clean photos from AutoTech Review shoots, without thumbnail lettering.
export const carPhotos={
 '2026-toyota-rav4':['toyota-rav4',724,415,'Red Toyota RAV4, front three-quarter view'],
 '2027-honda-cr-v':['honda-cr-v',740,412,'White 2027 Honda CR-V Hybrid, front three-quarter view'],
 '2026-bmw-x3':['bmw-x3',800,468,'Black 2026 BMW X3, front three-quarter view'],
 '2027-mercedes-benz-glc-300':['mercedes-glc-300',794,440,'Green 2027 Mercedes-Benz GLC 300, front three-quarter view'],
 '2027-mercedes-benz-c300':['mercedes-c300',800,454,'Black 2027 Mercedes-Benz C300, front three-quarter view'],
 '2026-toyota-camry-xse-awd':['toyota-camry',795,432,'White 2026 Toyota Camry XSE, front three-quarter view'],
 '2026-toyota-corolla-cross-hybrid':['toyota-corolla-cross',800,479,'Black 2026 Toyota Corolla Cross, front three-quarter view'],
 '2027-toyota-prius-plug-in':['toyota-prius-plug-in',800,409,'White 2027 Toyota Prius Plug-in, front three-quarter view']
};
export const photo=(slug,extra='loading="lazy"')=>{
 const p=carPhotos[slug];
 return p?`<img src="/assets/cars/${p[0]}.webp" width="${p[1]}" height="${p[2]}" alt="${p[3]}" ${extra}>`:'';
};
