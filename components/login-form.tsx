"use client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useForm } from "@tanstack/react-form";
import { signInSchema } from "@/lib/auth/auth-schema"
import { useRouter, useSearchParams } from "next/navigation"
import { useSession, useSignIn } from "@/lib/auth/create-auth-client"
import { useEffect } from "react"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {

  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/";

  const signIn = useSignIn({
    onSuccess: () => {
      // runs AFTER token is stored + session cached, so the guard won't bounce us
      router.replace(from);
    },
  })

  // if already login then move back to the user
  const { data: session, isPending } = useSession();
  useEffect(() => {
    if (!isPending && session) {
      router.replace(from);
    }
  }, [session, isPending, from, router]);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },


    validators: {
      onChange: signInSchema
    },

    onSubmit: async ({ value }) => {
      console.log(value);
      signIn.mutate(value);
    }
  })


  const showError = (field: any) =>
    field.state.meta.isTouched && field.state.meta.errors[0];

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field name="email">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>

                    <Input
                      id={field.name}
                      type="email"
                      placeholder="m@example.com"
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

              <form.Field name="password">
                {(field) => (
                  <Field>
                    <div className="flex items-center">
                      <FieldLabel htmlFor={field.name}>
                        Password
                      </FieldLabel>
                    </div>

                    <Input
                      id={field.name}
                      type="password"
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

              <Field>
                <Button type="submit">Login</Button>

                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <Link href="/auth/register">Register Now</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}