import { notFound, permanentRedirect } from "next/navigation"
import { paths } from "@/config/routes"

type Props = { params: Promise<{ slug: string }> }

/**
 * The old category URL, /services/category/{slug}: moves to
 * /services/{slug}, which shows the category (or a 404).
 */
export default async function OldServiceCategoryRoute({ params }: Props) {
  const { slug } = await params
  if (!/^[a-z][a-z0-9-]*$/.test(slug)) notFound()
  permanentRedirect(paths.serviceCategory(slug))
}
