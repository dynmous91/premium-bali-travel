export const businessName = "Premium Bali Travel";
export const phone = "+6281244444268";
export const phoneDisplay = "+62 812-4444-4268";

/** Address of the Google Maps listing shown in the reviews section. */
export const address = {
  street: "Jl. LBC Sunset No.17A",
  locality: "Kuta",
  regency: "Badung",
  region: "Bali",
  country: "ID",
};

export const googleReviewsUrl = "https://www.google.com/maps/place/Khas+Bali+-+Luxury+Car+Rental+%26+Premium+Transport+Service/@-8.7179025,115.1808644,17z/data=!4m8!3m7!1s0x2dd247b3caecb35b:0xb7688bf1404b25b!8m2!3d-8.7179078!4d115.1857353!9m1!1b1!16s%2Fg%2F11vs_w10gh?entry=ttu&g_ep=EgoyMDI2MDcxNS4wIKXMDSoASAFQAw%3D%3D";

export const whatsapp = (message: string) =>
  `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}`;
