import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertInquirySchema, type InsertInquiry } from "@shared/schema";
import { BUSINESS, whatsappLink, mailtoLink } from "@/lib/business";
import { GRADES, BAG_WEIGHTS, MINIMUM_ORDER, YARD_PICKUP } from "@/lib/grades";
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
  Truck,
  MessageCircle,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";

const PRODUCT_GRADES: string[] = [
  GRADES.lump.name,
  GRADES.cylindrical.name,
  GRADES.bbq.name,
  GRADES.bags.name,
  "Custom / Mixed Requirement",
];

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

type BuyerMode = "domestic" | "question";

export default function Contact() {
  const { toast } = useToast();
  const [mode, setMode] = useState<BuyerMode>("domestic");
  const [productGrade, setProductGrade] = useState(PRODUCT_GRADES[0]);
  const [pickup, setPickup] = useState(false);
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

  // Auto-prefill when arriving from /products quick-select pills
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get("mode");
    const paramProduct = params.get("product");
    const paramQty = params.get("qty");

    if (paramMode === "domestic" || paramMode === "question") {
      setMode(paramMode);
    }
    if (paramProduct && PRODUCT_GRADES.includes(paramProduct)) {
      setProductGrade(paramProduct);
    }
    if (params.has("pickup")) setPickup(true);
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
  const orderType = isQuestion ? topic : "Domestic";

  const destination = (data: InsertInquiry) =>
    isQuestion ? "" : pickup ? YARD_PICKUP : data.location;

  const buildFormattedMessage = (data: InsertInquiry) => {
    const contact = [
      `Name / Company: ${data.name}`,
      data.phone ? `Phone / WhatsApp: ${data.phone}` : null,
      data.email ? `Email: ${data.email}` : null,
    ];
    const lines = isQuestion
      ? [`About: ${topic}`, ...contact, `Message: ${data.message}`]
      : [
          "Order Type: Domestic (India)",
          `Product Grade: ${productGrade}`,
          data.quantity ? `Quantity / Volume: ${data.quantity}` : null,
          pickup
            ? `Collection: ${YARD_PICKUP}`
            : data.location
              ? `Delivery City & State: ${data.location}`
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
        ...(isQuestion && { quantity: "" }),
        location: destination(data),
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
    return phoneOk;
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
            Choose &ldquo;Get a quote&rdquo; for a price, or &ldquo;Something
            else&rdquo; for questions, existing orders, supplier offers and
            jobs.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* ENQUIRY FORM */}
          <div className="min-w-0 lg:col-span-3">
            <div className="rounded-2xl border border-card-border bg-card p-6 sm:p-8">
              {/* MODE TOGGLE */}
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-background p-1.5">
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
                  <span>Get a quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("question")}
                  aria-pressed={isQuestion}
                  data-testid="tab-rfq-question"
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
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
                  : "Bulk & Wholesale Quote"}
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
                  {/* TOPIC, OR PRODUCT GRADE */}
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
                    <div className="grid gap-5">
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
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium text-foreground">
                          Delivery or yard pickup?
                        </legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {[
                            { value: false, label: "Deliver to me" },
                            {
                              value: true,
                              label: "I'll collect from the yard",
                            },
                          ].map((option) => (
                            <label
                              key={option.label}
                              className="flex cursor-pointer items-center gap-2.5 rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground has-[:checked]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                            >
                              <input
                                type="radio"
                                name="pickup"
                                checked={pickup === option.value}
                                onChange={() => setPickup(option.value)}
                                className="h-4 w-4 accent-primary"
                              />
                              {option.label}
                            </label>
                          ))}
                        </div>
                        {pickup && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            Collect from {BUSINESS.yard.address}. Open{" "}
                            {BUSINESS.hours}.
                          </p>
                        )}
                      </fieldset>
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
                              placeholder="+91 98XXX XXXXX"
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
                            {isQuestion ? "Email" : "Business Email"}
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
                            <FormLabel>Quantity Required</FormLabel>
                            <FormControl>
                              <Input
                                placeholder={
                                  pickup
                                    ? "How many bags or tonnes"
                                    : "e.g. one truckload"
                                }
                                data-testid="input-quantity"
                                {...field}
                                value={field.value ?? ""}
                              />
                            </FormControl>
                            <p className="text-xs text-muted-foreground">
                              {pickup
                                ? "We will confirm a pickup time when we reply."
                                : MINIMUM_ORDER}
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {!isQuestion && !pickup && (
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Delivery City &amp; State</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. Hyderabad, Telangana"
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
                                : `Specify bag weight (${BAG_WEIGHTS}), GST billing, and expected delivery schedule...`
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
                                : `Charcoal RFQ — ${productGrade}`,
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
                            : `Hello Pranay Traders, I would like a bulk quote for ${productGrade}.`,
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
                    Where to find us
                  </p>
                  {[BUSINESS.yard, BUSINESS.office].map((place) => (
                    <div key={place.town} className="mt-2">
                      <p className="font-semibold text-foreground">
                        {place.town}
                      </p>
                      <address className="text-sm not-italic leading-relaxed text-muted-foreground">
                        {place.address}
                      </address>
                      {place === BUSINESS.yard && (
                        <p className="text-sm text-muted-foreground">
                          Open {BUSINESS.hours}
                        </p>
                      )}
                    </div>
                  ))}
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
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Full
                  truckloads across India
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tell us the delivery city and we quote for that load. Nearby
                  buyers can collect smaller loads from our yard.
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
