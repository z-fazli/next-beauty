
import { Suspense } from "react";
import UsersList from "@/components/admin/UsersList";

export const metadata = {
  title: "مدیریت کاربران | پنل ادمین",
};

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-zinc-500">
          در حال بارگذاری صفحه مدیریت کاربران...
        </div>
      }
    >
      <UsersList />
    </Suspense>
  );
}
