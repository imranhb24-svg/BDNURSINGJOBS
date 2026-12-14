// সাইটের সাধারণ তথ্য।
export const site = {
  name: "Bdnursingjobs",
  website: "https://www.bdnursingjobs.com",
  whatsapp: "8801518642677", // দেশের কোডসহ নম্বর, + ছাড়া
  email: "BdnursingJobs@gmail.com",
  messenger: "https://m.me/bdnursingjobs",
};

export function waLink(msg: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
}
