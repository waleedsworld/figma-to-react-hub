import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// A post status drives its icon, badge styling and the filter tabs below.
type PostStatus = "published" | "scheduled" | "draft";

interface Post {
  id: number;
  title: string;
  status: PostStatus;
  date: string;
  platform: string;
}

const initialPosts: Post[] = [
  {
    id: 1,
    title: "5 Tips for Better Social Media Engagement",
    status: "published",
    date: "2024-01-15",
    platform: "Instagram",
  },
  {
    id: 2,
    title: "Behind the Scenes: Our Creative Process",
    status: "scheduled",
    date: "2024-01-20",
    platform: "Facebook",
  },
  {
    id: 3,
    title: "New Product Launch Announcement",
    status: "draft",
    date: "2024-01-22",
    platform: "LinkedIn",
  },
  {
    id: 4,
    title: "Customer Success Story: How We Helped...",
    status: "published",
    date: "2024-01-10",
    platform: "Twitter",
  },
];

const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "Twitter", "TikTok"];

// "all" is a virtual filter that matches every status.
type StatusFilter = PostStatus | "all";

const getStatusIcon = (status: string) => {
  switch (status) {
    case "published":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "scheduled":
      return <Calendar className="h-4 w-4 text-amber-500" />;
    case "draft":
      return <Clock className="h-4 w-4 text-muted-foreground" />;
    default:
      return null;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "published":
      return <Badge variant="secondary" className="bg-green-100 text-green-700">Published</Badge>;
    case "scheduled":
      return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Scheduled</Badge>;
    case "draft":
      return <Badge variant="secondary">Draft</Badge>;
    default:
      return null;
  }
};

export default function ClientPosts() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Create Post dialog state.
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPlatform, setNewPlatform] = useState<string>(PLATFORMS[0]);
  const [newStatus, setNewStatus] = useState<PostStatus>("draft");
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Live per-status counts so the filter tabs can surface how much content
  // sits in each stage of the pipeline without an extra pass per render.
  const counts = useMemo(() => {
    const base = { all: posts.length, published: 0, scheduled: 0, draft: 0 };
    for (const post of posts) base[post.status] += 1;
    return base;
  }, [posts]);

  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        const matchesStatus = statusFilter === "all" || post.status === statusFilter;
        const matchesSearch = post.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [posts, statusFilter, searchQuery],
  );

  const resetForm = () => {
    setNewTitle("");
    setNewPlatform(PLATFORMS[0]);
    setNewStatus("draft");
    setNewDate(new Date().toISOString().slice(0, 10));
  };

  const handleCreatePost = () => {
    const title = newTitle.trim();
    if (!title) {
      toast({
        title: "Title required",
        description: "Give your post a title before saving it.",
        variant: "destructive",
      });
      return;
    }

    // Prepend the new post so it lands at the top of the feed immediately.
    const nextId = posts.reduce((max, post) => Math.max(max, post.id), 0) + 1;
    setPosts((prev) => [
      { id: nextId, title, platform: newPlatform, status: newStatus, date: newDate },
      ...prev,
    ]);

    toast({
      title: "Post created",
      description: `"${title}" was added as a ${newStatus} post.`,
    });

    resetForm();
    setCreateOpen(false);
  };

  const deletePost = (id: number) => {
    setPosts((prev) => prev.filter((post) => post.id !== id));
    toast({ title: "Post deleted", description: "The post has been removed." });
  };

  // Tabs are data-driven so counts and labels stay in sync automatically.
  const filterTabs: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "published", label: "Published" },
    { value: "scheduled", label: "Scheduled" },
    { value: "draft", label: "Drafts" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            My Posts
          </h2>
          <p className="text-muted-foreground mt-1">
            Create and manage your content posts.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Post
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search posts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status filter tabs with live counts */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <Button
            key={tab.value}
            size="sm"
            variant={statusFilter === tab.value ? "default" : "outline"}
            onClick={() => setStatusFilter(tab.value)}
            className="gap-2"
          >
            {tab.label}
            <Badge
              variant="secondary"
              className={
                statusFilter === tab.value
                  ? "bg-background/20 text-primary-foreground"
                  : ""
              }
            >
              {counts[tab.value]}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Posts List */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {statusFilter === "all"
              ? "All Posts"
              : filterTabs.find((t) => t.value === statusFilter)?.label}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="py-4 flex items-center justify-between gap-4 hover:bg-muted/50 -mx-4 px-4 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {getStatusIcon(post.status)}
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {post.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {post.platform} • {post.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(post.status)}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Post options">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deletePost(post.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {searchQuery || statusFilter !== "all"
                  ? "No posts match your filters."
                  : "No posts found. Create your first post!"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Post dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Create Post</DialogTitle>
            <DialogDescription>
              Draft a new post and pick where and when it should go out.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="post-title">Title</Label>
              <Input
                id="post-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What is this post about?"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select value={newPlatform} onValueChange={setNewPlatform}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLATFORMS.map((platform) => (
                      <SelectItem key={platform} value={platform}>
                        {platform}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={newStatus}
                  onValueChange={(value) => setNewStatus(value as PostStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="post-date">Date</Label>
              <Input
                id="post-date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePost}>
              <Plus className="h-4 w-4 mr-2" />
              Create Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
