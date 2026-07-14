import { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Upload,
  Search,
  Image as ImageIcon,
  Grid3X3,
  List,
  MoreHorizontal,
  Download,
  Trash2,
  HardDrive,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LibraryImage {
  id: number;
  name: string;
  // sizeBytes is the source of truth; the human-readable label is derived so
  // uploads and totals stay consistent no matter where the file came from.
  sizeBytes: number;
  date: string;
}

// How images are ordered in both grid and list views.
type SortKey = "date-desc" | "name-asc" | "size-desc";

const MB = 1024 * 1024;

// Render a byte count as a compact, human-friendly size string.
const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / MB).toFixed(1)} MB`;
};

const initialImages: LibraryImage[] = [
  { id: 1, name: "product-hero.jpg", sizeBytes: 2.4 * MB, date: "2024-01-15" },
  { id: 2, name: "team-photo.png", sizeBytes: 1.8 * MB, date: "2024-01-14" },
  { id: 3, name: "office-interior.jpg", sizeBytes: 3.2 * MB, date: "2024-01-12" },
  { id: 4, name: "event-banner.png", sizeBytes: 1.2 * MB, date: "2024-01-10" },
  { id: 5, name: "social-post-1.jpg", sizeBytes: 0.8 * MB, date: "2024-01-08" },
  { id: 6, name: "logo-dark.svg", sizeBytes: 0.1 * MB, date: "2024-01-05" },
];

export default function ClientImages() {
  const [images, setImages] = useState<LibraryImage[]>(initialImages);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortKey, setSortKey] = useState<SortKey>("date-desc");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter first, then sort, so the requested ordering always applies to the
  // exact set the user is currently looking at.
  const visibleImages = useMemo(() => {
    const filtered = images.filter((image) =>
      image.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortKey) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "size-desc":
          return b.sizeBytes - a.sizeBytes;
        case "date-desc":
        default:
          return b.date.localeCompare(a.date);
      }
    });
    return sorted;
  }, [images, searchQuery, sortKey]);

  // Total library footprint, shown in the summary bar.
  const totalBytes = useMemo(
    () => images.reduce((sum, image) => sum + image.sizeBytes, 0),
    [images],
  );

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const today = new Date().toISOString().slice(0, 10);
    let nextId = images.reduce((max, image) => Math.max(max, image.id), 0);

    const uploaded: LibraryImage[] = files.map((file) => ({
      id: ++nextId,
      name: file.name,
      sizeBytes: file.size,
      date: today,
    }));

    setImages((prev) => [...uploaded, ...prev]);
    toast({
      title: files.length > 1 ? "Images uploaded" : "Image uploaded",
      description: `Added ${files.length} file${files.length > 1 ? "s" : ""} to your library.`,
    });

    // Reset so re-selecting the same file still fires a change event.
    event.target.value = "";
  };

  const deleteImage = (id: number) => {
    setImages((prev) => prev.filter((image) => image.id !== id));
    toast({ title: "Image deleted", description: "The image has been removed." });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hidden input drives the visible Upload button and per-view menus. */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleUpload}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            Image Library
          </h2>
          <p className="text-muted-foreground mt-1">
            Upload and manage your images and assets.
          </p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4 mr-2" />
          Upload Image
        </Button>
      </div>

      {/* Storage summary */}
      <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-4 py-3 text-sm">
        <HardDrive className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium text-foreground">{images.length}</span>
        <span className="text-muted-foreground">
          image{images.length === 1 ? "" : "s"} •
        </span>
        <span className="font-medium text-foreground">{formatSize(totalBytes)}</span>
        <span className="text-muted-foreground">used</span>
      </div>

      {/* Search, sort and view toggle */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search images..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 items-center">
          <Select value={sortKey} onValueChange={(value) => setSortKey(value as SortKey)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-desc">Newest first</SelectItem>
              <SelectItem value="name-asc">Name (A–Z)</SelectItem>
              <SelectItem value="size-desc">Largest first</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-1">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="icon"
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            All Images ({visibleImages.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {visibleImages.map((image) => (
                <div
                  key={image.id}
                  className="group relative aspect-square bg-muted rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-muted-foreground/50" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                    <p className="text-white text-sm font-medium truncate">{image.name}</p>
                    <p className="text-white/70 text-xs">{formatSize(image.sizeBytes)}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Image options"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 text-white"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteImage(image.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {visibleImages.map((image) => (
                <div
                  key={image.id}
                  className="py-3 flex items-center justify-between gap-4 hover:bg-muted/50 -mx-4 px-4 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{image.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatSize(image.sizeBytes)} • {image.date}
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Image options">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteImage(image.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}

          {visibleImages.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {searchQuery
                  ? "No images match your search."
                  : "No images found. Upload your first image!"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
