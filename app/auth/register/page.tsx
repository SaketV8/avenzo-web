"use client"

import Container from "@/components/layout/Container"
import Section from "@/components/layout/Section"
import { RegisterForm } from "@/components/register-form"

export default function Page() {
    return (
        <>
            <Section>
                <Container>
                    <div className="border-left-right flex min-h-svh w-full justify-center p-6 pt-24">
                        <div className="w-full max-w-sm">
                            <RegisterForm />
                        </div>
                    </div>
                </Container>
            </Section>
        </>
    )
}
