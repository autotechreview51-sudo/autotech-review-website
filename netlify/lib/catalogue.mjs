// Only classify details stated in a title or already curated in the publication.
export const cleanTitle = title => String(title).replace(/\s*#\S+/g, '').trim();
const brands = [
  ['Mercedes-Benz', /\bMercedes(?:-Benz)?\b|\bGLC\s*300\b/i],
  ['Toyota', /\bToyota\b|\bCamry\b|\bRAV4\b|\bCorolla\s+Cross\b/i],
  ...['Acura','Alfa Romeo','Aston Martin','Audi','Bentley','BMW','Buick','Cadillac','Chevrolet','Chrysler','Dodge','Ferrari','Fiat','Ford','Genesis','GMC','Honda','Hyundai','Infiniti','Jaguar','Jeep','Kia','Lamborghini','Land Rover','Lexus','Lincoln','Lucid','Mazda','MINI','Mitsubishi','Nissan','Polestar','Porsche','Ram','Rivian','Rolls-Royce','Subaru','Tesla','Volkswagen','Volvo'].map(make => [make, new RegExp('\\b' + make.replaceAll(' ', '\\s+') + '\\b', 'i')])
];
const models = [
 ['Honda','SUV', /\b(?:CR[ -]?V|HR[ -]?V|Pilot|Passport)\b/i],
 ['Toyota','SUV', /\b(?:RAV4|Corolla\s+Cross|Highlander|Grand\s+Highlander)\b/i],
 ['Toyota','Sedan', /\bCamry\b/i],
 ['Mercedes-Benz','SUV', /\b(?:GLC|GLE|GLS|GLA|GLB)\s*\d{3}\b/i],
 ['Mercedes-Benz','Sedan', /\bC\s*300\b/i],
 ['BMW','SUV', /\b(?:BMW\s+)?(?:X[1-7]|iX3)\b/i],
 ['Audi','SUV', /\b(?:Audi\s+)?Q[2-8]\b/i],
 ['Tesla','SUV', /\b(?:Tesla\s+)?Model\s+[XY]\b/i]
];
const unique = values => [...new Set(values)].sort();
export function matchingVehicles(title, vehicles) {
  if (!/\b20\d{2}\b/.test(title)) return [];
  return vehicles.filter(vehicle => {
    const model = vehicle.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '\\s+');
    const match = new RegExp('\\b' + model + '\\b', 'i').exec(title);
    if (!match) return false;
    const year = [...title.slice(0, match.index).matchAll(/\b20\d{2}\b/g)].at(-1)?.[0];
    return String(vehicle.year) === year;
  });
}
export function videoMetadata(title, vehicles = []) {
  const knownModels = models.filter(([, ,pattern])=>pattern.test(title));
  const makes = unique([...knownModels.map(([make])=>make),...vehicles.map(v => v.make), ...brands.filter(([,pattern]) => pattern.test(title)).map(([make]) => make)]);
  // Comparisons belong under every explicitly named model year.
  const years = [...title.matchAll(/\b20\d{2}\b/g)].map(m=>m[0]);
  const types = unique([...knownModels.map(([,type])=>type),...vehicles.map(v => v.type), ...[['SUV', /\bSUVs?\b/i], ['Sedan', /\bsedans?\b/i], ['Truck', /\b(?:pickup|truck)s?\b/i], ['Hatchback', /\bhatchbacks?\b/i], ['Coupe', /\bcoup[eé]s?\b/i], ['Convertible', /\bconvertibles?\b/i], ['Minivan', /\bminivans?\b/i], ['Wagon', /\bwagons?\b/i]].filter(([,pattern]) => pattern.test(title)).map(([type]) => type)]);
  return { makes, years: unique([...vehicles.map(v => String(v.year)), ...years]), types };
}
export const validVideo = video => /^[\w-]{11}$/.test(video?.id || '') && typeof video.title === 'string' && video.title.trim() && Number.isFinite(Date.parse(video.published));
export const feedVideos = feed => [...new Map([...(feed.archive || []), ...(feed.latestVideos || []), ...(feed.latestLongVideos || []), ...(feed.latestShorts || [])].filter(validVideo).map(v => [v.id, v])).values()];
