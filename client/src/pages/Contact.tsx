import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertInquirySchema, type InsertInquiry } from "@shared/schema";
import { BUSINESS, whatsappLink, mailtoLink } from "@/lib/business";
import { GRADES } from "@/lib/grades";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Phone,
  Mail,
  MapPin,
  Linkedin,
  Instagram,
  CheckCircle2,
  Ship,
  Truck,
  MessageCircle,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";

const PRODUCT_GRADES: string[] = [
  GRADES.lump.name,
  GRADES.export.name,
  GRADES.bbq.name,
  GRADES.bags.name,
  "Custom / Mixed Requirement",
];

const INCOTERMS = ["FOB (Indian Port)", "CIF (Destination Port)", "EXW (Yard)"];

// Saved in the enquiry sheet as the kind of enquiry, so keep these exact names.
const TOPICS = [
  { value: "Question", label: "A question about your charcoal or delivery" },
  { value: "Existing order", label: "An order I already placed" },
  {
    value: "Supplier or service offer",
    label: "I want to sell or supply to you",
  },
  { value: "Job", label: "Work with you" },
  { value: "Something else", label: "Something else" },
];

type BuyerMode = "domestic" | "export" | "question";

export default function Contact() {
  const { toast } = useToast();
  const [mode, setMode] = useState<BuyerMode>("domestic");
  const [productGrade, setProductGrade] = useState(PRODUCT_GRADES[0]);
  const [incoterm, setIncoterm] = useState(INCOTERMS[0]);
  const [topic, setTopic] = useState(TOPICS[0].value);
  const [fallbackSummary, setFallbackSummary] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [website, setWebsite] = useState("");

  const form = useForm<InsertInquiry>({
    resolver: zodResolver(insertInquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      quantity: "",
      location: "",
      message: "",
    },
  });

  // Auto-prefill when arriving from /products quick-select pills or /exports CTAs
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get("mode");
    const paramProduct = params.get("product");
    const paramQty = params.get("qty");

    if (
      paramMode === "export" ||
      paramMode === "domestic" ||
      paramMode === "question"
    ) {
      setMode(paramMode);
    }
    if (paramProduct && PRODUCT_GRADES.includes(paramProduct)) {
      setProductGrade(paramProduct);
    }
    if (paramQty) {
      form.setValue("quantity", paramQty);
    }
  }, [form]);

  const changeMode = (next: BuyerMode) => {
    setMode(next);
    setSent(false);
    setFallbackSummary(null);
    form.clearErrors();
  };

  const isQuestion = mode === "question";
  const kind = isQuestion ? "message" : "request";
  const orderType = isQuestion
    ? topic
    : mode === "export"
      ? `Export, ${incoterm}`
      : "Domestic";

  const buildFormattedMessage = (data: InsertInquiry) => {
    const contact = [
      `Name / Company: ${data.name}`,
      data.phone ? `Phone / WhatsApp: ${data.phone}` : null,
      data.email ? `Email: ${data.email}` : null,
    ];
    const lines = isQuestion
      ? [`About: ${topic}`, ...contact, `Message: ${data.message}`]
      : [
          `Order Type: ${mode === "export" ? "International Export" : "Domestic (India)"}`,
          `Product Grade: ${productGrade}`,
          data.quantity ? `Quantity / Volume: ${data.quantity}` : null,
          mode === "export" ? `Preferred Incoterm: ${incoterm}` : null,
          data.location
            ? `${mode === "export" ? "Destination Country & Port" : "Delivery City & State"}: ${data.location}`
            : null,
          ...contact,
          `Details: ${data.message}`,
        ];
    return lines.filter(Boolean).join("\n");
  };

  const mutation = useMutation({
    mutationFn: async (data: InsertInquiry) => {
      return apiRequest("POST", "/api/inquiries", {
        ...data,
        // Fields hidden in this mode may still hold text typed in another one.
        ...(isQuestion && { quantity: "", location: "" }),
        orderType,
        product: isQuestion ? "" : productGrade,
        website,
      });
    },
    onSuccess: () => {
      setFallbackSummary(null);
      setSent(true);
      toast({
        title: isQuestion ? "Message sent" : "Quote request sent",
        description: "Thank you. It has reached our trade desk.",
      });
      form.reset();
    },
    onError: (_e: Error, variables: InsertInquiry) => {
      // Say plainly that nothing was sent, and offer the same details by WhatsApp or email.
      setFallbackSummary(buildFormattedMessage(variables));
      toast({
        variant: "destructive",
        title: `Your ${kind} was not sent`,
        description:
          "Something went wrong on our side. Use WhatsApp or email below instead.",
      });
    },
  });

  // Which contact details are needed depends on the tab, so it is not in the schema.
  const contactOk = () => {
    const { phone, email } = form.getValues();
    const fail = (field: "phone" | "email", message: string) => {
      form.setError(field, { message });
      return false;
    };
    if (isQuestion)
      return phone || email
        ? true
        : fail("phone", "Enter a phone number or an email");
    const phoneOk = phone ? true : fail("phone", "Please enter a phone number");
    const emailOk =
      mode === "export" && !email
        ? fail("email", "Enter an email for export quotes")
        : true;
    return phoneOk && emailOk;
  };

  const submit = (data: InsertInquiry) => {
    if (!contactOk()) return;
    setSent(false);
    setFallbackSummary(null);
    mutation.mutate(data);
  };

  return (
    <div>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Contact the Trade Desk
          </span>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Get a quote or ask a question
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Choose domestic or export for a price, or &ldquo;Something
            else&rdquo; for questions, existing orders, supplier offers and
            jobs.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* DUAL-MODE RFQ FORM */}
          <div className="min-w-0 lg:col-span-3">
            <div className="rounded-2xl border border-card-border bg-card p-6 sm:p-8">
              {/* MODE TOGGLE */}
              <div className="grid grid-cols-2 gap-2 rounded-xl border sm:grid-cols-3 border-border bg-background p-1.5">
                <button
                  type="button"
                  onClick={() => changeMode("domestic")}
                  aria-pressed={mode === "domestic"}
                  data-testid="tab-rfq-domestic"
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    mode === "domestic"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>Domestic</span>
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("export")}
                  aria-pressed={mode === "export"}
                  data-testid="tab-rfq-export"
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    mode === "export"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Ship className="h-4 w-4 shrink-0" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("question")}
                  aria-pressed={isQuestion}
                  data-testid="tab-rfq-question"
                  className={`col-span-2 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors sm:col-span-1 ${
                    isQuestion
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Something else</span>
                </button>
              </div>

              <h2 className="mt-6 font-display text-xl font-bold text-foreground">
                {isQuestion
                  ? "Ask or tell us something"
                  : mode === "export"
                    ? "International Container Export RFQ"
                    : "Domestic Bulk & Wholesale RFQ"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isQuestion
                  ? "Give a phone number or an email so we can reply. Fields marked with * are required."
                  : "Fields marked with * are required."}
              </p>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(submit, () => void contactOk())}
                  className="mt-6 space-y-5"
                >
                  {/* TOPIC, OR PRODUCT GRADE + INCOTERM (EXPORT) */}
                  {isQuestion ? (
                    <div>
                      <label
                        htmlFor="topic"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        What is it about?
                      </label>
                      <select
                        id="topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        data-testid="select-topic"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {TOPICS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div
                      className={`grid gap-5 ${mode === "export" ? "sm:grid-cols-2" : ""}`}
                    >
                      <div>
                        <label
                          htmlFor="grade"
                          className="mb-2 block text-sm font-medium text-foreground"
                        >
                          Charcoal Grade
                        </label>
                        <select
                          id="grade"
                          value={productGrade}
                          onChange={(e) => setProductGrade(e.target.value)}
                          data-testid="select-product-grade"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {PRODUCT_GRADES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>

                      {mode === "export" && (
                        <div>
                          <label
                            htmlFor="incoterm"
                            className="mb-2 block text-sm font-medium text-foreground"
                          >
                            Preferred Incoterm
                          </label>
                          <select
                            id="incoterm"
                            value={incoterm}
                            onChange={(e) => setIncoterm(e.target.value)}
                            data-testid="select-incoterm"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {INCOTERMS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name &amp; Company *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Your name / company name"
                              data-testid="input-name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Phone / WhatsApp {isQuestion ? "" : "*"}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={
                                mode === "export"
                                  ? "With country code, e.g. +971"
                                  : "+91 98XXX XXXXX"
                              }
                              data-testid="input-phone"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {isQuestion ? "Email" : "Business Email"}{" "}
                            {mode === "export" ? "*" : ""}
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="buyer@company.com"
                              data-testid="input-email"
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {!isQuestion && (
                      <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {mode === "export"
                                ? "Volume (Containers / MT)"
                                : "Quantity Required"}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder={
                                  mode === "export"
                                    ? "e.g. 1x 20ft, 2x 40ft HC, 25 MT"
                                    : "e.g. 500 kg, 10 Tons"
                                }
                                data-testid="input-quantity"
                                {...field}
                                value={field.value ?? ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {!isQuestion && (
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {mode === "export"
                              ? "Destination Country & Port"
                              : "Delivery City & State"}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={
                                mode === "export"
                                  ? "e.g. Jebel Ali, UAE"
                                  : "e.g. Hyderabad, Telangana"
                              }
                              data-testid="input-location"
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {isQuestion
                            ? "Your Message *"
                            : "Packaging & Order Details *"}
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            rows={4}
                            placeholder={
                              isQuestion
                                ? "Tell us what you need. For an existing order, include the order date and quantity."
                                : mode === "export"
                                  ? "Specify lump size preference, bag type (Kraft / PP / OEM branding), target delivery window, or lab test requirements..."
                                  : "Specify bag weight (10 kg / 25 kg / 50 kg), GST billing, and expected delivery schedule..."
                            }
                            data-testid="input-message"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Bots fill this in; people never see it. */}
                  <div className="hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </label>
                  </div>

                  {sent && (
                    <div
                      role="status"
                      className="rounded-xl border border-green-600/50 bg-green-600/10 p-4 text-sm"
                      data-testid="status-inquiry-sent"
                    >
                      <p className="font-semibold text-foreground">
                        Your {isQuestion ? "message" : "quote request"} has been
                        sent.
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        We will reply using the contact details you gave.
                      </p>
                    </div>
                  )}

                  {fallbackSummary && (
                    <div
                      role="alert"
                      data-testid="status-inquiry-failed"
                      className="rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm"
                    >
                      <p className="font-semibold text-foreground">
                        Your {kind} was not sent. Send the same details
                        yourself:
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        <Button asChild size="sm" className="font-semibold">
                          <a
                            href={whatsappLink(
                              `Hello Pranay Traders, here is my ${isQuestion ? "message" : "charcoal RFQ"}:\n\n${fallbackSummary}`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <SiWhatsapp className="mr-1.5 h-4 w-4" /> Send on
                            WhatsApp
                          </a>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="font-semibold"
                        >
                          <a
                            href={mailtoLink(
                              BUSINESS.emailPrimary,
                              isQuestion
                                ? `${topic} (website message)`
                                : `Charcoal RFQ (${mode === "export" ? "Export" : "Domestic"}) — ${productGrade}`,
                              fallbackSummary,
                            )}
                          >
                            <Mail className="mr-1.5 h-4 w-4" /> Send via Email
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="submit"
                      size="lg"
                      className="font-semibold"
                      disabled={mutation.isPending}
                      data-testid="button-submit-inquiry"
                    >
                      {mutation.isPending
                        ? "Sending..."
                        : `Send ${isQuestion ? "message" : "quote request"}`}
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="font-semibold"
                    >
                      <a
                        href={whatsappLink(
                          isQuestion
                            ? "Hello Pranay Traders, I have a question."
                            : `Hello Pranay Traders, I would like a ${mode === "export" ? "container export" : "domestic bulk"} quote for ${productGrade}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="button-contact-whatsapp"
                      >
                        <SiWhatsapp className="mr-2 h-4 w-4" /> Chat on WhatsApp
                      </a>
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>

          {/* CONTACT INFO */}
          <div className="min-w-0 lg:col-span-2">
            <div className="space-y-4">
              <a
                href={`tel:${BUSINESS.phoneRaw}`}
                className="flex items-start gap-4 rounded-xl border border-card-border bg-card p-5 hover-elevate"
                data-testid="link-contact-phone"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Trade Desk Phone / WhatsApp
                  </p>
                  <p className="font-semibold text-foreground">
                    {BUSINESS.phoneDisplay}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-4 rounded-xl border border-card-border bg-card p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Business Email
                  </p>
                  <a
                    href={mailtoLink(
                      BUSINESS.emailPrimary,
                      "Charcoal RFQ — Pranay Traders",
                    )}
                    className="block font-semibold text-foreground [overflow-wrap:anywhere] hover:text-primary"
                  >
                    {BUSINESS.emailPrimary}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-card-border bg-card p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Origin &amp; Operations
                  </p>
                  <p className="font-semibold text-foreground">
                    {BUSINESS.location}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Dispatching pan-India &amp; via East-Coast Indian Ports
                  </p>
                </div>
              </div>

              {BUSINESS.showSocials &&
                (BUSINESS.linkedin || BUSINESS.instagram) && (
                  <div className="rounded-xl border border-card-border bg-card p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Follow Us
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {BUSINESS.linkedin && (
                        <a
                          href={BUSINESS.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover-elevate"
                          data-testid="link-contact-linkedin"
                        >
                          <Linkedin className="h-4 w-4 text-primary" /> LinkedIn
                        </a>
                      )}
                      {BUSINESS.instagram && (
                        <a
                          href={BUSINESS.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover-elevate"
                          data-testid="link-contact-instagram"
                        >
                          <Instagram className="h-4 w-4 text-primary" />{" "}
                          {BUSINESS.instagramHandle || "Instagram"}
                        </a>
                      )}
                    </div>
                  </div>
                )}

              <div className="rounded-xl border border-primary/30 bg-primary/10 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Domestic FTL
                  &amp; Export Containers
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We handle full truckloads across India as well as 20ft and
                  40ft HC container shipments on FOB / CIF terms.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MAP */}
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-foreground">
            Sourcing Region
          </h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-card-border">
            <iframe
              title="Pranay Traders sourcing region map"
              src={BUSINESS.mapsEmbed}
              width="100%"
              height="360"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              data-testid="map-embed"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
