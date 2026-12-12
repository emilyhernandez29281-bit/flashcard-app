(function () {
    "use strict";

    const button = document.getElementById("upgradeButton");
    const message = document.getElementById("billingMessage");
    const status = document.getElementById("planStatus");
    const planButton = document.getElementById("planBadge");
    const subscriptionPanel = document.getElementById("subscriptionPanel");
    const closeSubscriptionPanel = document.getElementById("closeSubscriptionPanel");
    const portalButton = document.getElementById("subscriptionPortalButton");
    const panelUpgradeButton = document.getElementById("subscriptionUpgradeButton");
    const comparison = document.getElementById("subscriptionComparison");
    const panelDetails = document.getElementById("subscriptionPanelDetails");
    const panelTitle = document.getElementById("subscriptionPanelTitle");
    const panelPlan = document.getElementById("subscriptionPanelPlan");
    const panelSummary = document.getElementById("subscriptionPanelSummary");
    const panelStatus = document.getElementById("subscriptionPanelStatus");
    const panelDateLabel = document.getElementById("subscriptionPanelDateLabel");
    const panelDate = document.getElementById("subscriptionPanelDate");
    const panelMessage = document.getElementById("subscriptionPanelMessage");
    const defaultLabel = button.textContent;
    let generation = 0;
    let checkoutBusy = false;
    let canCheckout = false;
    let canManage = false;
    let returnPending = false;
    let pendingChecks = 0;
    let latestRows = [];
    function publishPlan(ready, isPro = false, userId = null) {
        window.accountLimits?.setPlan({ ready, isPro, userId });
    }

    function formatDate(value) {
        const date = new Date(value);
        return value && Number.isFinite(date.getTime())
            ? date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
            : "—";
    }

    function getPlanDetails(rows) {
        const proRows = rows.filter(row => row.is_pro_price === true && row.livemode === false);
        const active = proRows.find(row => ["active", "trialing"].includes(row.status)
            && new Date(row.current_period_end).getTime() > Date.now()
            && (!row.cancel_at || new Date(row.cancel_at).getTime() > Date.now()));
        const ongoing = proRows.find(row => !["canceled", "incomplete_expired"].includes(row.status));
        return { proRows, active, ongoing };
    }

    function renderSubscriptionPanel(rows) {
        const { proRows, active, ongoing } = getPlanDetails(rows);
        const record = active || ongoing || proRows[0] || rows[0];
        const scheduledEnd = Boolean(active && (active.cancel_at || active.cancel_at_period_end));
        const showComparison = !active && canCheckout;
        comparison.hidden = !showComparison;
        panelDetails.hidden = showComparison;
        panelTitle.textContent = showComparison ? "Go Pro" : "Subscription";
        subscriptionPanel.classList.toggle("is-upgrade", showComparison);
        if (showComparison) {
            const limits = window.accountLimits?.limits;
            document.getElementById("comparisonLanguages").textContent = String(limits?.languages ?? 3);
            document.getElementById("comparisonSets").textContent = String(limits?.sets ?? 3);
            document.getElementById("comparisonCards").textContent = String(limits?.cards ?? 50);
        }
        panelPlan.textContent = active ? "Pro" : "Free";
        panelPlan.classList.toggle("is-pro", Boolean(active));
        if (active) {
            panelSummary.textContent = scheduledEnd
                ? "Pro stays active until the scheduled end date."
                : "Unlimited languages, sets, and flashcards.";
            panelStatus.textContent = scheduledEnd ? "Ending" : active.status === "trialing" ? "Trial" : "Active";
            panelDateLabel.textContent = scheduledEnd ? "Access ends" : "Renews";
            panelDate.textContent = formatDate(active.cancel_at || active.current_period_end);
        } else if (ongoing) {
            panelSummary.textContent = "Your subscription needs attention in Stripe.";
            panelStatus.textContent = ongoing.status === "past_due" ? "Payment due" : "Needs attention";
            panelDateLabel.textContent = "Billing date";
            panelDate.textContent = formatDate(ongoing.current_period_end);
        } else {
            panelSummary.textContent = record
                ? "Your previous subscription is no longer active."
                : "Go Pro for unlimited languages, sets, and flashcards.";
            panelStatus.textContent = record ? "Ended" : "Active";
            panelDateLabel.textContent = record ? "Ended" : "Billing date";
            panelDate.textContent = record ? formatDate(record.current_period_end) : "None";
        }
        panelStatus.classList.toggle("is-active", panelStatus.textContent === "Active");
        panelUpgradeButton.hidden = !canCheckout;
        panelUpgradeButton.disabled = checkoutBusy || !canCheckout;
        portalButton.hidden = !canManage;
        portalButton.disabled = checkoutBusy || !canManage;
        panelMessage.textContent = canCheckout
            ? "Upgrade securely with Stripe."
            : "Payment and cancellation open securely with Stripe.";
    }

    // Display only: paid feature permissions must also be enforced in the backend.
    async function refreshPlan() {
        const requestId = ++generation;
        publishPlan(false);
        canCheckout = false;
        canManage = false;
        planButton.disabled = true;
        button.disabled = true;
        status.textContent = "Checking subscription...";
        try {
            const { data: auth, error: authError } = await window.supabaseClient.auth.getSession();
            if (requestId !== generation) return;
            if (authError) throw authError;
            if (!auth.session) {
                returnPending = false;
                latestRows = [];
                subscriptionPanel.hidden = true;
                status.textContent = "Sign in to view your plan";
                button.hidden = true;
                showMessage("");
                return;
            }
            const { data: rows, error } = await window.supabaseClient
                .from("billing_subscriptions")
                .select("*") // Compatible while the additive cancel_at migration is being applied.
                .eq("user_id", auth.session.user.id)
                .eq("livemode", false);
            if (requestId !== generation) return;
            if (error || !Array.isArray(rows)) throw error || new Error("Missing subscription data");
            latestRows = rows;
            canManage = rows.some(row => row.livemode === false);
            const { active, ongoing: ongoingRecord } = getPlanDetails(rows);
            const ongoing = Boolean(ongoingRecord);
            button.hidden = Boolean(active || ongoing);
            canCheckout = !ongoing;
            if (returnPending && !active) canCheckout = false;
            renderSubscriptionPanel(rows);
            publishPlan(true, Boolean(active), auth.session.user.id);
            if (active) {
                status.textContent = active.status === "trialing" ? "Pro — test trial" : "Pro — test subscription";
                let text = "Your subscription is verified. Languages, sets, and cards are unlimited.";
                if (active.cancel_at || active.cancel_at_period_end) {
                    const endValue = active.cancel_at || active.current_period_end;
                    const end = new Date(endValue);
                    if (endValue && Number.isFinite(end.getTime())) {
                        const date = end.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
                        status.textContent += ` · Ends ${date}`;
                        text += ` Cancellation is scheduled for ${date}.`;
                    } else {
                        text += " Cancellation is scheduled at the end of the billing period.";
                    }
                }
                showMessage(text);
                returnPending = false;
                pendingChecks = 0;
            } else if (ongoing) {
                status.textContent = "Test subscription needs attention";
                showMessage("Select your plan badge to review your subscription and payment details.");
            } else {
                status.textContent = "Free plan";
                showMessage(returnPending
                    ? "Waiting for payment confirmation. Your plan will update automatically."
                    : checkout === "cancelled" ? "Checkout was cancelled." : "");
                // Don't encourage duplicate purchases while the webhook is still arriving.
                if (returnPending) canCheckout = false;
            }
        } catch {
            if (requestId !== generation) return;
            status.textContent = "Subscription status unavailable";
            showMessage("Couldn't read your subscription. Check your connection and return to this tab to retry.");
        } finally {
            if (requestId === generation) {
                button.disabled = checkoutBusy || !canCheckout;
                planButton.disabled = checkoutBusy || !(canManage || canCheckout);
                panelUpgradeButton.disabled = checkoutBusy || !canCheckout;
                portalButton.disabled = checkoutBusy || !canManage;
                if (returnPending && pendingChecks < 12) {
                    pendingChecks += 1;
                    setTimeout(() => {
                        if (requestId === generation && !checkoutBusy) void refreshPlan();
                    }, 5000);
                }
            }
        }
    }

    function showMessage(text) {
        message.textContent = text;
        message.hidden = !text;
    }

    const returnUrl = new URL(window.location.href);
    const checkout = returnUrl.searchParams.get("checkout");
    if (returnUrl.searchParams.get("billing") === "returned") {
        returnUrl.searchParams.delete("billing");
        window.history.replaceState(window.history.state, "", returnUrl.href);
    }
    if (checkout === "success" || checkout === "cancelled") {
        returnPending = checkout === "success";
        showMessage(checkout === "success"
            ? "Checking your subscription with Supabase..."
            : "Checkout was cancelled. You can try again when you're ready.");
        returnUrl.searchParams.delete("checkout");
        window.history.replaceState(window.history.state, "", returnUrl.href);
    }

    async function openCheckout() {
        if (button.disabled || !canCheckout || checkoutBusy) return;
        checkoutBusy = true;
        planButton.disabled = true;
        panelUpgradeButton.disabled = true;
        panelUpgradeButton.textContent = "Opening checkout...";
        button.disabled = true;
        button.textContent = "Opening checkout…";
        showMessage("");
        try {
            await refreshPlan();
            if (!canCheckout) return;
            const { data: auth, error: authError } = await window.supabaseClient.auth.getSession();
            if (authError || !auth.session) throw new Error("Please sign in before opening checkout.");
            const { data, error } = await window.supabaseClient.functions.invoke("create_checkout", {
                headers: { Authorization: `Bearer ${auth.session.access_token}` },
                body: {},
            });
            if (error) {
                let detail = "Could not open checkout. Check your connection and Supabase function settings, then try again.";
                if (error.context && typeof error.context.json === "function") {
                    try {
                        const response = await error.context.json();
                        if (typeof response.error === "string") detail = response.error;
                    } catch { /* Keep the readable fallback for non-JSON responses. */ }
                }
                throw new Error(detail);
            }
            const checkoutUrl = new URL(data?.url);
            if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com" || checkoutUrl.username || checkoutUrl.password) {
                throw new Error("The checkout service returned an unexpected link. Please try again.");
            }
            window.location.assign(checkoutUrl.href);
        } catch (error) {
            showMessage(error.message || "Could not open checkout. Please try again.");
            panelMessage.textContent = error.message || "Could not open checkout. Please try again.";
        } finally {
            checkoutBusy = false;
            button.disabled = !canCheckout;
            planButton.disabled = !(canManage || canCheckout);
            panelUpgradeButton.disabled = !canCheckout;
            panelUpgradeButton.textContent = "Upgrade to Pro";
            button.textContent = defaultLabel;
        }
    }
    button.addEventListener("click", openCheckout);
    panelUpgradeButton.addEventListener("click", openCheckout);

    planButton.addEventListener("click", () => {
        if (planButton.disabled || !(canManage || canCheckout) || checkoutBusy) return;
        renderSubscriptionPanel(latestRows);
        subscriptionPanel.hidden = false;
        closeSubscriptionPanel.focus();
    });

    closeSubscriptionPanel.addEventListener("click", () => {
        subscriptionPanel.hidden = true;
        planButton.focus();
    });

    portalButton.addEventListener("click", async () => {
        if (portalButton.disabled || !canManage || checkoutBusy) return;
        checkoutBusy = true;
        planButton.disabled = true;
        button.disabled = true;
        portalButton.disabled = true;
        portalButton.textContent = "Opening Stripe...";
        const requestId = generation;
        showMessage("");
        panelMessage.textContent = "Creating a secure billing session...";
        try {
            const { data: auth, error: authError } = await window.supabaseClient.auth.getSession();
            if (authError || !auth.session) throw new Error("Please sign in to manage your subscription.");
            if (requestId !== generation) return;
            const { data, error } = await window.supabaseClient.functions.invoke("create_billing_portal", {
                headers: { Authorization: `Bearer ${auth.session.access_token}` }, body: {},
            });
            if (requestId !== generation) return;
            if (error) {
                let detail = "Could not open billing management. Please try again.";
                if (typeof error.context?.json === "function") {
                    try {
                        const body = await error.context.json();
                        if (typeof body.error === "string") detail = body.error;
                    } catch { /* Keep the fallback for non-JSON errors. */ }
                }
                throw new Error(detail);
            }
            const url = new URL(data?.url);
            if (url.protocol !== "https:" || url.hostname !== "billing.stripe.com" || url.username || url.password) {
                throw new Error("Billing management returned an unexpected link. Please try again.");
            }
            window.location.assign(url.href);
        } catch (error) {
            if (requestId === generation) {
                const text = error.message || "Could not open billing management.";
                panelMessage.textContent = text;
                showMessage(text);
            }
        } finally {
            checkoutBusy = false;
            portalButton.textContent = "Billing settings";
            portalButton.disabled = !canManage;
            planButton.disabled = !(canManage || canCheckout);
            button.disabled = !canCheckout;
        }
    });

    window.addEventListener("focus", () => { if (!checkoutBusy) void refreshPlan(); });
    window.supabaseClient.auth.onAuthStateChange((_event, session) => {
        // Invalidate old reads immediately, but defer Supabase calls outside its auth callback.
        ++generation;
        publishPlan(false);
        canCheckout = false;
        canManage = false;
        latestRows = [];
        subscriptionPanel.hidden = true;
        portalButton.disabled = true;
        panelUpgradeButton.disabled = true;
        planButton.disabled = true;
        button.disabled = true;
        button.hidden = true;
        status.textContent = session ? "Checking subscription..." : "Sign in to view your plan";
        showMessage("");
        setTimeout(() => void refreshPlan(), 0);
    });
    void refreshPlan();
})();
