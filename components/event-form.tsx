"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "@tanstack/react-form";
import {
  createEventSchema,
  CreateEventInput,
  EventStatus,
} from "@/lib/schema/event-schema";
import {
  categoriesQueryOptions,
  useCreateCategory,
} from "@/lib/query/category-query-option";
import { Plus } from "lucide-react";

const toRFC3339 = (local: string) => (local ? `${local}:00Z` : "");

interface EventFormProps {
  defaultValues: CreateEventInput;
  onSubmit: (data: CreateEventInput) => void;
  submitLabel: string;
  isPending: boolean;
  title?: string;
  description?: string;
}

export function EventForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isPending,
  title = "Create Event",
  description = "Fill in the details below.",
}: EventFormProps) {
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const { data: categories, isLoading: categoriesLoading } = useQuery(
    categoriesQueryOptions,
  );
  const createCategory = useCreateCategory();

  const form = useForm({
    defaultValues,
    validators: { onChange: createEventSchema },
    onSubmit: async ({ value }) => {
      const payload: CreateEventInput = {
        ...value,
        startTime: toRFC3339(value.startTime),
        endTime: toRFC3339(value.endTime),
        registrationDeadline: toRFC3339(value.registrationDeadline),
      };
      onSubmit(payload);
    },
  });

  const showError = (field: any) =>
    field.state.meta.isTouched && field.state.meta.errors[0];

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) return;
    createCategory.mutate(newCategoryName.trim(), {
      onSuccess: (newCategory) => {
        // Auto-select the newly created category in the form
        form.setFieldValue("categoryId", newCategory.id);
        setNewCategoryName("");
        setIsCategoryDialogOpen(false);
      },
    });
  };

  return (
    <div className={cn("flex flex-col gap-6")}>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup className="grid gap-4">
              {/* Title */}
              <form.Field name="title">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                    <Input
                      id={field.name}
                      type="text"
                      placeholder="Event title"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              {/* Description */}
              <form.Field name="description">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                    <Input
                      id={field.name}
                      type="text"
                      placeholder="What's this event about?"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              {/* Venue & City */}
              <div className="grid grid-cols-2 gap-4">
                <form.Field name="venue">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Venue</FieldLabel>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="Venue name"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field>

                <form.Field name="city">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>City</FieldLabel>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="City"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field>
              </div>

              {/* Map Link */}
              <form.Field name="mapLink">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Map Link</FieldLabel>
                    <Input
                      id={field.name}
                      type="url"
                      placeholder="https://maps.google.com/..."
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              {/* Capacity & Category */}
              <div className="grid grid-cols-2 gap-4">
                <form.Field name="capacity">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Capacity</FieldLabel>
                      <Input
                        id={field.name}
                        type="number"
                        min={1}
                        placeholder="100"
                        value={field.state.value}
                        onChange={(e) =>
                          field.handleChange(Number(e.target.value))
                        }
                        onBlur={field.handleBlur}
                      />
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field>

                {/* <form.Field name="categoryId">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Category</FieldLabel>
                      <div className="flex items-start gap-2">
                        <Select
                          value={
                            field.state.value ? String(field.state.value) : ""
                          }
                          onValueChange={(val) =>
                            field.handleChange(Number(val))
                          }
                          disabled={categoriesLoading}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue
                              placeholder={
                                categoriesLoading
                                  ? "Loading..."
                                  : "Select category"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat.id} value={String(cat.id)}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Dialog
                          open={isCategoryDialogOpen}
                          onOpenChange={setIsCategoryDialogOpen}
                        >
                          <DialogTrigger
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="shrink-0"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            }
                          ></DialogTrigger>
                          <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                              <DialogTitle>Add Category</DialogTitle>
                              <DialogDescription>
                                Create a new event category.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                              <Field>
                                <FieldLabel>Category Name</FieldLabel>
                                <Input
                                  placeholder="e.g. Technology"
                                  value={newCategoryName}
                                  onChange={(e) =>
                                    setNewCategoryName(e.target.value)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter")
                                      handleCreateCategory();
                                  }}
                                />
                              </Field>
                            </div>
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setIsCategoryDialogOpen(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={handleCreateCategory}
                                disabled={
                                  !newCategoryName.trim() ||
                                  createCategory.isPending
                                }
                              >
                                {createCategory.isPending
                                  ? "Creating..."
                                  : "Create"}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field> */}
                <form.Field name="categoryId">
                  {(field) => {
                    const selectedCategory = categories?.find(
                      (c) => c.id === field.state.value,
                    );

                    return (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Category</FieldLabel>
                        <div className="flex items-start gap-2">
                          <Select
                            value={
                              field.state.value ? String(field.state.value) : ""
                            }
                            onValueChange={(val) =>
                              field.handleChange(Number(val))
                            }
                            disabled={categoriesLoading}
                          >
                            <SelectTrigger className="flex-1">
                              <SelectValue
                                placeholder={
                                  categoriesLoading
                                    ? "Loading..."
                                    : "Select category"
                                }
                              >
                                {selectedCategory?.name}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              {categories?.map((cat) => (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* + button stays exactly the same */}
                          <Dialog
                            open={isCategoryDialogOpen}
                            onOpenChange={setIsCategoryDialogOpen}
                          >
                            <DialogTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  className="shrink-0"
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              }
                            ></DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle>Add Category</DialogTitle>
                                <DialogDescription>
                                  Create a new event category.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="py-4">
                                <Field>
                                  <FieldLabel>Category Name</FieldLabel>
                                  <Input
                                    placeholder="e.g. Technology"
                                    value={newCategoryName}
                                    onChange={(e) =>
                                      setNewCategoryName(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter")
                                        handleCreateCategory();
                                    }}
                                  />
                                </Field>
                              </div>
                              <DialogFooter>
                                <Button
                                  variant="outline"
                                  onClick={() => setIsCategoryDialogOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  onClick={handleCreateCategory}
                                  disabled={
                                    !newCategoryName.trim() ||
                                    createCategory.isPending
                                  }
                                >
                                  {createCategory.isPending
                                    ? "Creating..."
                                    : "Create"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                        {showError(field) && (
                          <p className="text-sm text-destructive">
                            {field.state.meta.errors[0]?.message}
                          </p>
                        )}
                      </Field>
                    );
                  }}
                </form.Field>
              </div>

              {/* Start & End Time */}
              <div className="grid grid-cols-2 gap-4">
                <form.Field name="startTime">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Start Time</FieldLabel>
                      <Input
                        id={field.name}
                        type="datetime-local"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field>

                <form.Field name="endTime">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>End Time</FieldLabel>
                      <Input
                        id={field.name}
                        type="datetime-local"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {showError(field) && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </Field>
                  )}
                </form.Field>
              </div>

              {/* Registration Deadline */}
              <form.Field name="registrationDeadline">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>
                      Registration Deadline
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type="datetime-local"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              {/* Status — shadcn Select */}
              <form.Field name="status">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Status</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(val) =>
                        field.handleChange(val as EventStatus)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">DRAFT</SelectItem>
                        <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
                        <SelectItem value="REGISTRATION_CLOSED">
                          REGISTRATION_CLOSED
                        </SelectItem>
                        <SelectItem value="ONGOING">ONGOING</SelectItem>
                        <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                        <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                      </SelectContent>
                    </Select>
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              {/* Banner Image */}
              <form.Field name="bannerImage">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>
                      Banner Image URL
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type="url"
                      placeholder="https://example.com/banner.jpg"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {showError(field) && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </Field>
                )}
              </form.Field>

              <Button type="submit" className="w-full" disabled={isPending}>
                {submitLabel}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
