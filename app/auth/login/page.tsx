import Container from "@/components/layout/Container"
import Section from "@/components/layout/Section"
import { LoginForm } from "@/components/login-form"
import { Suspense } from "react"

function Ske() {
    return (
        <>
            <Section>
                <Container>
                    <div className="border-left-right flex min-h-svh w-full justify-center p-6 pt-24">
                        {/* <div className="border-left-right flex min-h-svh w-full items-center justify-center p-6 md:p-10"> */}
                        <div className="w-full max-w-sm"></div>
                    </div>
                </Container>
            </Section>
        </>
    )
}
export default function Page() {
    return (
        <>
            <Suspense fallback={<Ske/>}>
                <Section>
                    <Container>
                        <div className="border-left-right flex min-h-svh w-full justify-center p-6 pt-24">
                            {/* <div className="border-left-right flex min-h-svh w-full items-center justify-center p-6 md:p-10"> */}
                            <div className="w-full max-w-sm">

                                <LoginForm />
                            </div>
                        </div>
                    </Container>
                </Section>
            </Suspense>
        </>
    )
}
