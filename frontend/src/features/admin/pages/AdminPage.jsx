import PageHeader from "@/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ModerationHistoryTab from "@/features/admin/components/ModerationHistoryTab";
import ReportsTab from "@/features/admin/components/ReportsTab";
import UsersTab from "@/features/admin/components/UsersTab";

const AdminPage = () => (
  <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
    <PageHeader eyebrow="Trust and safety" title="Moderation" description="Review reports, protect users, and preserve an auditable reason for every decision." />
    <Tabs defaultValue="reports" className="mt-7">
      <TabsList className="max-w-full overflow-x-auto">
        <TabsTrigger value="reports">Reports</TabsTrigger>
        <TabsTrigger value="users">Users</TabsTrigger>
        <TabsTrigger value="history">Audit history</TabsTrigger>
      </TabsList>
      <TabsContent value="reports" className="mt-5"><ReportsTab /></TabsContent>
      <TabsContent value="users" className="mt-5"><UsersTab /></TabsContent>
      <TabsContent value="history" className="mt-5"><ModerationHistoryTab /></TabsContent>
    </Tabs>
  </div>
);

export default AdminPage;
