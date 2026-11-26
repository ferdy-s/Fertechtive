
"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Pencil, Plus, Save } from "lucide-react";

import { upsertProject } from "./actions";
import ProjectUpload from "@/components/ProjectUpload";
import RichTextEditor from "./RichTextEditor";
import CategorySelect from "./CategorySelect";
import SlugField from "./SlugField";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Button } from "@/components/ui/button";

type ProjectData = {
  id: string;
  slug: string | null;
  title: string | null;
  description: string | null;
  content?: string | null;
  tags?: unknown;
  images?: unknown;
  thumbnailUrl?: string | null;
  published?: boolean | null;
  category?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  canonicalUrl?: string | null;
  ogImage?: string | null;
};

type Props =
  | {
      mode: "create";
      project?: never;
    }
  | {
      mode: "edit";
      project: ProjectData;
    };

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function FormField({
  name,
  label,
  defaultValue,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  hint?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm">
      <span className="font-medium">{label}</span>

      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        className="h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 outline-none transition focus:ring-2 focus:ring-ring"
      />

      {hint && (
        <span className="text-xs text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

function FormTextarea({
  name,
  label,
  defaultValue,
  required,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm">
      <span className="font-medium">
        {label}
        {required ? " *" : ""}
      </span>

      <textarea
        name={name}
        rows={4}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="w-full min-w-0 resize-y rounded-lg border border-input bg-background px-3 py-2 outline-none transition focus:ring-2 focus:ring-ring"
      />

      {hint && (
        <span className="text-xs text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

function SubmitButton({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="gap-2">
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Save className="h-4 w-4" />
      )}

      {pending
        ? "Menyimpan..."
        : mode === "create"
          ? "Simpan Project"
          : "Simpan Perubahan"}
    </Button>
  );
}

export default function ProjectFormDrawer({ mode, project }: Props) {
  const [open, setOpen] = useState(false);
  const generatedId = useId().replace(/:/g, "");
  const imagesInputId = `project-images-${generatedId}`;

  const initialImages = stringArray(project?.images);
  const initialThumbnail =
    project?.thumbnailUrl ?? initialImages[0] ?? null;

  async function handleSubmit(formData: FormData) {
    await upsertProject(formData);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {mode === "create" ? (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <SheetHeader className="border-b px-5 py-5 text-left sm:px-6">
          <SheetTitle>
            {mode === "create" ? "Create New Project" : "Edit Project"}
          </SheetTitle>

          <SheetDescription>
            {mode === "create"
              ? "Tambahkan project baru ke portfolio."
              : `Perbarui informasi project ${project?.title ?? ""}.`}
          </SheetDescription>
        </SheetHeader>

        <form
          action={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          {mode === "edit" && project && (
            <input type="hidden" name="id" value={project.id} />
          )}

          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-6">
            {/* BASIC INFORMATION */}
            <section className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold">Basic Information</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Informasi utama project.
                </p>
              </div>

              <FormField
                name="title"
                label="Project Title"
                defaultValue={project?.title}
              />

              <SlugField basePath="/portfolio" />

              <CategorySelect required />

              <FormTextarea
                name="description"
                label="Short Description"
                defaultValue={project?.description}
                required
              />

              <label className="flex min-h-10 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
                <span className="font-medium">Publish Project</span>

                <input
                  type="checkbox"
                  name="published"
                  defaultChecked={project?.published ?? false}
                  className="h-4 w-4 accent-primary"
                />
              </label>
            </section>

            {/* PROJECT CONTENT */}
            <section className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold">Project Content</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Detail dan media project.
                </p>
              </div>

              <RichTextEditor
                key={`editor-${mode}-${project?.id ?? "new"}`}
                name="content"
                label="Project Details"
                initialHTML={project?.content ?? ""}
              />

              <FormField
                name="tags"
                label="Tags"
                defaultValue={stringArray(project?.tags).join(", ")}
                hint="Pisahkan dengan koma atau baris baru."
              />

              <div className="rounded-lg border bg-muted/20 p-4">
                <div className="mb-3">
                  <h4 className="text-sm font-semibold">Project Images</h4>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Upload gambar dan pilih thumbnail utama.
                  </p>
                </div>

                <ProjectUpload
                  key={`upload-${mode}-${project?.id ?? "new"}`}
                  initialImages={initialImages}
                  initialThumbnail={initialThumbnail}
                  inputId={imagesInputId}
                />

                <input
                  type="hidden"
                  name="images"
                  id={imagesInputId}
                  defaultValue={JSON.stringify({
                    images: initialImages,
                    thumbnail: initialThumbnail,
                  })}
                />
              </div>
            </section>

            {/* SEO SETTINGS */}
            <section className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold">SEO Settings</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Optimasi metadata dan tampilan mesin pencari.
                </p>
              </div>

              <FormField
                name="metaTitle"
                label="Meta Title"
                defaultValue={project?.metaTitle}
                hint="Disarankan 50–70 karakter."
              />

              <FormTextarea
                name="metaDescription"
                label="Meta Description"
                defaultValue={project?.metaDescription}
                hint="Disarankan maksimal 160 karakter."
              />

              <FormField
                name="metaKeywords"
                label="Meta Keywords"
                defaultValue={project?.metaKeywords}
                hint="Pisahkan dengan koma."
              />

              <FormField
                name="canonicalUrl"
                label="Canonical URL"
                defaultValue={project?.canonicalUrl}
              />

              <FormField
                name="ogImage"
                label="Open Graph Image URL"
                defaultValue={project?.ogImage}
                hint="Ukuran rekomendasi 1200 × 630."
              />
            </section>
          </div>

          {/* FOOTER */}
          <div className="flex shrink-0 items-center justify-end gap-2 border-t bg-background px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>

            <SubmitButton mode={mode} />
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
