import { headers } from "next/headers";
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaWhatsapp } from "react-icons/fa";

// "التواصل": share this request. The sites need the full address, so we read the host from the request
export default async function ShareLinks({ path }: { path: string }) {
  const h = await headers();
  const url = encodeURIComponent(`${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}${path}`);
  const links = [
    { name: "Facebook", Icon: FaFacebookF, href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { name: "Twitter", Icon: FaTwitter, href: `https://twitter.com/intent/tweet?url=${url}` },
    { name: "LinkedIn", Icon: FaLinkedinIn, href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { name: "WhatsApp", Icon: FaWhatsapp, href: `https://wa.me/?text=${url}` },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-background-white p-5">
      <h2 className="text-sm font-bold text-text-black">التواصل</h2>
      <ul className="flex justify-end gap-3">
        {links.map(({ name, Icon, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noreferrer" aria-label={`مشاركة على ${name}`} className="flex size-9 items-center justify-center rounded border border-secondary-teal text-secondary-teal hover:bg-secondary-teal hover:text-white">
              <Icon aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
