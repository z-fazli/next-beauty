// app/admin/comments/page.js
import CommentsList from "@/components/admin/CommentsList";

export default function AdminCommentsPage() {
  return (
    <div className="p-6">
      <CommentsList />
    </div>
  );
}