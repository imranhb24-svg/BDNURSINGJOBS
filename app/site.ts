// সাইটের সাধারণ তথ্য।
export const site = {
  adsenseClient: "", // AdSense Publisher ID, যেমন "ca-pub-1234567890123456"
  name: "Bdnursingjobs",
  website: "https://bdnursingjobs.com",
  whatsapp: "8801518642677", // দেশের কোডসহ নম্বর, + ছাড়া
  email: "BdnursingJobs@gmail.com",
  messenger: "https://m.me/bdnursingjobs",
};

export function waLink(msg: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
}
