import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function SearchBar({
  initialQuery,
}: {
  initialQuery: string
}) {
  return (
    <form action="/admin/posts" method="GET" className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

      <Input
        name="q"
        defaultValue={initialQuery}
        placeholder="Cari judul atau deskripsi artikel..."
        className="pl-9"
      />
    </form>
  )
}