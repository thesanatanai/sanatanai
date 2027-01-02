"use client";

import WelcomeStep from "./WelcomeStep";
import "@/css/onboarding.css";
import { useEffect, useState } from "react";
import { signOut } from "@/utils/api";

const Welcome = () => {
    const [step, setStep] = useState<"google" | "terms">("terms");

    useEffect(() => {
        // Read the actual browser URL.
        const logout =
            new URLSearchParams(window.location.search).get("logout") ===
            "true";

        // The logout URL always shows this page, and ends the session on the server.
        if (logout) {
            void signOut();
        }
        // A visitor who is signed in never gets here: the proxy sends them to the app.
    }, []);

    return (
        <div className="welcome dawn col">
            <div className="welcome-content">
                <WelcomeStep step={step} setStep={setStep} />
            </div>
        </div>
    );
};

export default Welcome;