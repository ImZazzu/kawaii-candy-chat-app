"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AdminNav } from "@/components/admin/admin-nav";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="md:hidden">
            <Menu className="mr-2 h-4 w-4" />
            Admin menu
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Admin navigation</DialogTitle>
        </DialogHeader>
        <AdminNav onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
