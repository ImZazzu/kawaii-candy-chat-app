import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CommentsAdminClient } from "@/components/admin/comments-admin-client";

export default function AdminCommentsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Comments"
        titleAccent="Moderation"
        description="Review and remove abusive bot comments."
      />
      <CommentsAdminClient />
    </div>
  );
}
