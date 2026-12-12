import { redirect } from "next/navigation"
import { anchors } from "@/config/routes"

// The contact form is a homepage section. Dashboard content can link to
// "/contact", so send those visitors to the form instead of a 404.
export default function ContactRoute() {
  redirect(anchors.contact)
}
