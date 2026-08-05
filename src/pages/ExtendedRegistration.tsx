import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Upload,
  FileCheck,
  User,
  Shield,
  Heart,
  Book,
  Users,
  CheckCircle,
} from "lucide-react";
import TithePledgeSection from "@/components/registration/TithePledgeSection";
import SoulPledgeSection from "@/components/registration/SoulPledgeSection";
import { FieldTooltip } from "@/components/ui/field-tooltip";
import { useFieldTooltips } from "@/hooks/useFieldTooltips";

const ExtendedRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const tips = useFieldTooltips("registration");


  // ID Verification (FIRST)
  const [govIdType, setGovIdType] = useState("");
  const [govIdFile, setGovIdFile] = useState<File | null>(null);
  const [secondaryIdType, setSecondaryIdType] = useState("");
  const [secondaryIdFile, setSecondaryIdFile] = useState<File | null>(null);

  // Identity
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");

  // Parental Consent (if minor)
  const [isMinor, setIsMinor] = useState(false);
  const [parentName, setParentName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [parentConsentFile, setParentConsentFile] = useState<File | null>(null);

  // Demographics
  const [ageGroup, setAgeGroup] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [familyStatus, setFamilyStatus] = useState("");
  const [doctrine, setDoctrine] = useState("");
  const [denomination, setDenomination] = useState("");
  const [maturityLevel, setMaturityLevel] = useState([1]);
  const [economicClass, setEconomicClass] = useState("");
  const [currentState, setCurrentState] = useState("");
  const [spiritualBackground, setSpiritualBackground] = useState("");
  const [nationality, setNationality] = useState("");

  // Bible Preferences
  const [preferredBibleVersion, setPreferredBibleVersion] = useState("");
  const [readingStyle, setReadingStyle] = useState("");
  const [audioBiblePreferred, setAudioBiblePreferred] = useState(false);
  const [bibleFamiliarity, setBibleFamiliarity] = useState([1]);

  // Platform Preferences
  const [interestedPlatforms, setInterestedPlatforms] = useState<string[]>([]);
  const [servicePreference, setServicePreference] = useState("");
  const [communicationPreference, setCommunicationPreference] = useState("");

  // Pledge Level
  const [pledgeLevel, setPledgeLevel] = useState([1]);
  const [pledgeAccepted, setPledgeAccepted] = useState(false);

  // WLB Ratings
  const [wlbRatings, setWlbRatings] = useState({
    spirit: [5],
    soul: [5],
    body: [5],
    career: [5],
    finance: [5],
    family: [5],
    relatives: [5],
    acquaintances: [5],
    advocate: [5],
    environment: [5],
  });

  // Inline form errors (field key -> message)
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Separate expand state for platform category dropdowns
  const [expandedCats, setExpandedCats] = useState<string[]>([]);

  // Drag-and-drop state for ID upload zones
  const [dragOverGovId, setDragOverGovId] = useState(false);
  const [dragOverSecondaryId, setDragOverSecondaryId] = useState(false);

  // Image preview URLs (revoked in useEffect cleanup)
  const [govIdPreviewUrl, setGovIdPreviewUrl] = useState<string | null>(null);
  const [secondaryIdPreviewUrl, setSecondaryIdPreviewUrl] = useState<
    string | null
  >(null);
  const [parentConsentPreviewUrl, setParentConsentPreviewUrl] = useState<
    string | null
  >(null);

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    calculateAge();
  }, [dateOfBirth]);

  useEffect(() => {
    if (!govIdFile || !govIdFile.type.startsWith("image/")) {
      setGovIdPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(govIdFile);
    setGovIdPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [govIdFile]);

  useEffect(() => {
    if (!secondaryIdFile || !secondaryIdFile.type.startsWith("image/")) {
      setSecondaryIdPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(secondaryIdFile);
    setSecondaryIdPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [secondaryIdFile]);

  useEffect(() => {
    if (!parentConsentFile || !parentConsentFile.type.startsWith("image/")) {
      setParentConsentPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(parentConsentFile);
    setParentConsentPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [parentConsentFile]);

  const checkAuth = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setUserId(user.id);
      setEmail(user.email || "");
    }
  };

  const calculateAge = () => {
    if (dateOfBirth) {
      const today = new Date();
      const birth = new Date(dateOfBirth);
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      setIsMinor(age < 18);
    }
  };

  const idTypes = [
    { value: "passport", label: "Passport" },
    { value: "drivers_license", label: "Driver's License" },
    { value: "state_id", label: "State ID" },
    { value: "national_id", label: "National ID" },
    { value: "military_id", label: "Military ID" },
    { value: "social_security", label: "Social Security Card" },
    { value: "birth_certificate", label: "Birth Certificate" },
  ];

  const doctrines = [
    "Anglican",
    "Apostolic",
    "Baptist",
    "Catholic",
    "Church of Christ",
    "Evangelical",
    "Lutheran",
    "Methodist",
    "Non-Denominational",
    "Orthodox",
    "Pentecostal",
    "Presbyterian",
    "Seventh-Day Adventist",
    "Other",
  ];

  // Group doctrines A-Z
  const doctrinesByLetter = doctrines.reduce<Record<string, string[]>>((acc, d) => {
    const letter = d[0].toUpperCase();
    (acc[letter] = acc[letter] || []).push(d);
    return acc;
  }, {});
  const doctrineLetters = Object.keys(doctrinesByLetter).sort();

  const bibleVersions = [
    "KJV - King James Version",
    "NIV - New International Version",
    "ESV - English Standard Version",
    "NASB - New American Standard Bible",
    "NLT - New Living Translation",
    "NKJV - New King James Version",
    "The Message",
    "Amplified Bible",
    "Other",
  ];

  const platformCategories: { name: string; path: string; sub: string[] }[] = [
    { name: "System", path: "/system", sub: ["RAG + PGVector", "JetSi", "Coordinator", "Story-Telling (Past)", "Journaling (Present)", "Future", "Sphere"] },
    { name: "Sphere", path: "/sphere", sub: ["Revive AdServer", "Analytics"] },
    { name: "Directory", path: "/referrals", sub: [] },
    { name: "Career", path: "/career", sub: ["Remote Freelance", "LifeLeverage", "RE Network", "Employer Connections"] },
    { name: "Outdoors", path: "/outdoors", sub: ["Event Calendar", "Field Trips", "Camp-Hiking", "Real Estate"] },
    { name: "Soulmate", path: "/soulmate", sub: ["Pets & Exotics", "People"] },
    { name: "E-Commerce", path: "/shop", sub: ["Our Merchandise", "Dropshippers", "AliDropship Plugin", "Shopify Plugin", "Tech", "E-Vehicles", "Manufacturers", "Suppliers", "Retailers", "Food", "Services", "Corporations", "Agents", "Memberships", "Free", "Used", "Betting", "Affiliates", "Multi Vendor", "Stores", "Store Donation", "App Store"] },
    { name: "Communications", path: "/communications", sub: ["Live Phone & Messaging", "Meet Stranger (Omegle Alternative)", "Choose by Rooms", "Video-Conferencing (Zoom/Google Alt)", "Stream", "Go-Live", "Remote", "Video (YouTube Alternative)", "Image & Video Editor"] },
    { name: "Office", path: "/office", sub: ["Doc Creation", "E-Sign", "Voting", "Maps", "Note-Sync", "Calendar-Sync", "Messenger-Sync", "Notifications-Sync", "Remote", "CRM", "CMS", "Email"] },
    { name: "Treasury", path: "/treasury", sub: ["Donations", "Banking System"] },
    { name: "News", path: "/news", sub: [] },
    { name: "Automations", path: "/automation", sub: [] },
    { name: "Software", path: "/app-store", sub: [] },
    { name: "Hosting", path: "/under-construction", sub: [] },
    { name: "Analytics", path: "/admin/analytics", sub: [] },
    { name: "Drive", path: "/drive", sub: [] },
    { name: "Gadgets", path: "/gadgets", sub: [] },
    { name: "Cloud", path: "/satellite-cloud", sub: [] },
    { name: "Satellite & Edge Cloud", path: "/satellite-cloud", sub: [] },
    { name: "Data-Bank", path: "/under-construction", sub: [] },
  ];

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void
  ) => {
    const files = e.target.files;
    if (files && files[0]) {
      setter(files[0]);
      toast.success("File uploaded successfully");
    }
  };

  const togglePlatform = (platform: string) => {
    setInterestedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const acceptTypes = "image/*,application/pdf";
  const isValidDropFile = (file: File) =>
    file.type.startsWith("image/") || file.type === "application/pdf";

  const handleDrop = (
    e: React.DragEvent,
    setter: (file: File | null) => void,
    errorKey: string,
    setDragOver: (v: boolean) => void
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!isValidDropFile(file)) {
      toast.error("Please drop an image or PDF file");
      return;
    }
    setter(file);
    clearError(errorKey);
    toast.success("File uploaded successfully");
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!govIdFile) newErrors.govIdFile = "Please upload primary government ID";
    if (!secondaryIdFile)
      newErrors.secondaryIdFile = "Please upload secondary ID";
    if (!fullName) newErrors.fullName = "Please enter your full legal name";
    if (!dateOfBirth) newErrors.dateOfBirth = "Please enter your date of birth";
    if (!email) newErrors.email = "Please enter your email address";

    if (!userId) {
      if (!password) newErrors.password = "Password is required";
      else if (password.length < 8)
        newErrors.password = "Password must be at least 8 characters";
      if (password && password.length >= 8 && password !== confirmPassword)
        newErrors.confirmPassword = "Passwords do not match";
    }

    if (isMinor) {
      if (!parentName)
        newErrors.parentName =
          "Parent/guardian name is required for users under 18";
      if (!parentEmail)
        newErrors.parentEmail =
          "Parent/guardian email is required for users under 18";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstKey = Object.keys(newErrors)[0];
      document
        .getElementById(firstKey)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      let currentUserId = userId;

      // If not logged in, create account first, then ensure we have an authenticated session
      if (!currentUserId) {
        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/dashboard`,
            },
          });

        if (signUpError) throw signUpError;

        currentUserId = signUpData.user?.id ?? null;
        if (!currentUserId) throw new Error("User ID not found after sign up");

        // Some auth configurations return no session on signUp; in that case sign in before uploading
        if (!signUpData.session) {
          const { data: signInData, error: signInError } =
            await supabase.auth.signInWithPassword({
              email,
              password,
            });
          if (signInError) throw signInError;

          // Prefer the authenticated user's id (should match the new account)
          currentUserId = signInData.user?.id ?? currentUserId;
        }

        setUserId(currentUserId);
      }

      if (!currentUserId) throw new Error("User ID not found");

      // Helper function to upload file and save reference to user_documents
      const uploadAndSaveDocument = async (
        file: File,
        bucketName: string,
        documentType: string,
        userId: string
      ): Promise<string | null> => {
        const fileExt = file.name.split(".").pop();
        const path = `${userId}/${documentType}-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(path, file);

        if (uploadError) {
          console.error(`Upload error for ${documentType}:`, uploadError);
          return null;
        }

        // Save reference to user_documents table
        const { error: docError } = await supabase
          .from("user_documents")
          .insert({
            user_id: userId,
            document_type: documentType,
            bucket_name: bucketName,
            file_path: path,
            original_filename: file.name,
            mime_type: file.type,
          });

        if (docError) {
          console.error(`Document save error for ${documentType}:`, docError);
        }

        return path;
      };

      // Upload ID documents
      let govIdUrl = null;
      let secondaryIdUrl = null;
      let parentConsentUrl = null;

      if (govIdFile) {
        govIdUrl = await uploadAndSaveDocument(
          govIdFile,
          "id-documents",
          "government-id",
          currentUserId
        );
      }

      if (secondaryIdFile) {
        secondaryIdUrl = await uploadAndSaveDocument(
          secondaryIdFile,
          "id-documents",
          "secondary-id",
          currentUserId
        );
      }

      if (parentConsentFile && isMinor) {
        parentConsentUrl = await uploadAndSaveDocument(
          parentConsentFile,
          "parental-consent",
          "parental-consent",
          currentUserId
        );
      }

      // Save extended profile
      const { error: profileError } = await supabase
        .from("user_profiles_extended" as any)
        .upsert({
          user_id: currentUserId,
          full_legal_name: fullName,
          date_of_birth: dateOfBirth || null,
          phone_number: phone,
          physical_address: residentialAddress,
          government_id_type: govIdType,
          government_id_url: govIdUrl,
          secondary_id_type: secondaryIdType,
          secondary_id_url: secondaryIdUrl,
          is_minor: isMinor,
          parent_guardian_name: parentName || null,
          parent_guardian_email: parentEmail || null,
          parent_guardian_phone: parentPhone || null,
          parental_consent_url: parentConsentUrl,
          parental_consent_date:
            isMinor && parentConsentFile ? new Date().toISOString() : null,
          age_group: ageGroup || null,
          marital_status: maritalStatus || null,
          family_status: familyStatus || null,
          doctrine: doctrine || null,
          denomination: denomination || null,
          maturity_level: maturityLevel[0],
          economic_class: economicClass || null,
          current_state: currentState || null,
          spiritual_background: spiritualBackground || null,
          nationality: nationality || null,
          preferred_bible_version: preferredBibleVersion || null,
          reading_style: readingStyle || null,
          audio_bible_preferred: audioBiblePreferred,
          bible_familiarity: bibleFamiliarity[0],
          interested_platforms: interestedPlatforms,
          service_preference: servicePreference || null,
          communication_preference: communicationPreference || null,
          pledge_level: pledgeLevel[0],
          pledge_accepted_at: pledgeAccepted ? new Date().toISOString() : null,
          wlb_spirit_rating: wlbRatings.spirit[0],
          wlb_soul_rating: wlbRatings.soul[0],
          wlb_body_rating: wlbRatings.body[0],
          wlb_career_rating: wlbRatings.career[0],
          wlb_finance_rating: wlbRatings.finance[0],
          wlb_family_rating: wlbRatings.family[0],
          wlb_relatives_rating: wlbRatings.relatives[0],
          wlb_acquaintances_rating: wlbRatings.acquaintances[0],
          wlb_advocate_rating: wlbRatings.advocate[0],
          wlb_environment_rating: wlbRatings.environment[0],
          registration_completed: true,
          registration_step: 1,
        } as any);

      if (profileError) throw profileError;

      // Update main profile with current state
      await supabase
        .from("profiles")
        .update({ current_state: currentState })
        .eq("user_id", currentUserId);

      // Fire confetti celebration
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7"] });
      setTimeout(() => confetti({ particleCount: 100, spread: 120, origin: { y: 0.4 } }), 300);

      toast.success("🎉 Registration completed! Welcome to the movement.");
      // Post-register landing (v1welcome) per product brief
      setTimeout(() => navigate("/v1welcome"), 1500);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              🌱 Life Coordination Registration
            </CardTitle>
            <CardDescription>
              Personalize your journey across 84 FEATURES, platforms. You'll be connected based on your selections!
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Section 1: ID Verification (FIRST) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" /> 1. Identity Verification
            </CardTitle>
            <CardDescription>
              Upload 2 forms of ID for secure platform access (Required)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Primary ID */}
              <div id="govIdFile" className="space-y-3">
                <Label className="text-base font-semibold flex items-center justify-between w-full">
                  <span>Primary Government ID *</span>
                  <FieldTooltip text={tips.government_id?.text || "Your primary government-issued photo ID is used to verify your identity and protect the community from fraud."} faqLink={tips.government_id?.faqLink || "why-primary-id"} />
                </Label>
                <Select
                  value={govIdType}
                  onValueChange={(v) => {
                    setGovIdType(v);
                    clearError("govIdFile");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    {idTypes.slice(0, 5).map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div
                  className={
                    errors.govIdFile
                      ? "border-2 border-dashed rounded-lg p-4 text-center border-destructive transition-colors " +
                        (dragOverGovId ? "bg-primary/10 border-primary" : "")
                      : "border-2 border-dashed rounded-lg p-4 text-center transition-colors " +
                        (dragOverGovId ? "bg-primary/10 border-primary" : "")
                  }
                  onDragEnter={() => setDragOverGovId(true)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDragLeave={() => setDragOverGovId(false)}
                  onDrop={(e) =>
                    handleDrop(e, setGovIdFile, "govIdFile", setDragOverGovId)
                  }
                >
                  {govIdFile ? (
                    <div className="flex flex-col items-center gap-2">
                      {govIdPreviewUrl ? (
                        <img
                          src={govIdPreviewUrl}
                          alt="Primary ID preview"
                          className="max-h-32 w-auto rounded-md border object-contain"
                        />
                      ) : (
                        <FileCheck className="w-6 h-6 text-primary" />
                      )}
                      <span className="text-sm">{govIdFile.name}</span>
                    </div>
                  ) : dragOverGovId ? (
                    <p className="text-sm text-primary font-medium">
                      Drop file here
                    </p>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground mb-2">
                        Drag and drop or click to upload
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept={acceptTypes}
                    className="hidden"
                    id="gov-id"
                    onChange={(e) => {
                      handleFileUpload(e, setGovIdFile);
                      if (e.target.files?.[0]) clearError("govIdFile");
                    }}
                  />
                  <Button variant="outline" size="sm" asChild>
                    <label htmlFor="gov-id" className="cursor-pointer">
                      {govIdFile ? "Change" : "Upload"}
                    </label>
                  </Button>
                </div>
                {errors.govIdFile && (
                  <p className="text-sm text-destructive">{errors.govIdFile}</p>
                )}
              </div>

              {/* Secondary ID */}
              <div id="secondaryIdFile" className="space-y-3">
                <Label className="text-base font-semibold flex items-center justify-between w-full">
                  <span>Secondary ID *</span>
                  <FieldTooltip text={tips.secondary_id?.text || "A second form of ID adds an extra layer of verification, helping us ensure account authenticity and prevent impersonation."} faqLink={tips.secondary_id?.faqLink || "why-secondary-id"} />
                </Label>
                <Select
                  value={secondaryIdType}
                  onValueChange={(v) => {
                    setSecondaryIdType(v);
                    clearError("secondaryIdFile");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    {idTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div
                  className={
                    errors.secondaryIdFile
                      ? "border-2 border-dashed rounded-lg p-4 text-center border-destructive transition-colors " +
                        (dragOverSecondaryId
                          ? "bg-primary/10 border-primary"
                          : "")
                      : "border-2 border-dashed rounded-lg p-4 text-center transition-colors " +
                        (dragOverSecondaryId
                          ? "bg-primary/10 border-primary"
                          : "")
                  }
                  onDragEnter={() => setDragOverSecondaryId(true)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDragLeave={() => setDragOverSecondaryId(false)}
                  onDrop={(e) =>
                    handleDrop(
                      e,
                      setSecondaryIdFile,
                      "secondaryIdFile",
                      setDragOverSecondaryId
                    )
                  }
                >
                  {secondaryIdFile ? (
                    <div className="flex flex-col items-center gap-2">
                      {secondaryIdPreviewUrl ? (
                        <img
                          src={secondaryIdPreviewUrl}
                          alt="Secondary ID preview"
                          className="max-h-32 w-auto rounded-md border object-contain"
                        />
                      ) : (
                        <FileCheck className="w-6 h-6 text-primary" />
                      )}
                      <span className="text-sm">{secondaryIdFile.name}</span>
                    </div>
                  ) : dragOverSecondaryId ? (
                    <p className="text-sm text-primary font-medium">
                      Drop file here
                    </p>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground mb-2">
                        Drag and drop or click to upload
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept={acceptTypes}
                    className="hidden"
                    id="secondary-id"
                    onChange={(e) => {
                      handleFileUpload(e, setSecondaryIdFile);
                      if (e.target.files?.[0]) clearError("secondaryIdFile");
                    }}
                  />
                  <Button variant="outline" size="sm" asChild>
                    <label htmlFor="secondary-id" className="cursor-pointer">
                      {secondaryIdFile ? "Change" : "Upload"}
                    </label>
                  </Button>
                </div>
                {errors.secondaryIdFile && (
                  <p className="text-sm text-destructive">
                    {errors.secondaryIdFile}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" /> 2. Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div id="fullName">
                <Label>Full Legal Name *<FieldTooltip text={tips.full_name?.text || ""} faqLink={tips.full_name?.faqLink} /></Label>
                <Input
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError("fullName");
                  }}
                  placeholder="Enter your full legal name"
                  className={errors.fullName ? "border-destructive" : undefined}
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.fullName}
                  </p>
                )}
              </div>
              <div id="dateOfBirth">
                <Label>Date of Birth *<FieldTooltip text={tips.date_of_birth?.text || ""} faqLink={tips.date_of_birth?.faqLink} /></Label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value);
                    clearError("dateOfBirth");
                  }}
                  className={
                    errors.dateOfBirth ? "border-destructive" : undefined
                  }
                />
                {errors.dateOfBirth && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.dateOfBirth}
                  </p>
                )}
                {isMinor && !errors.dateOfBirth && (
                  <p className="text-sm text-amber-600 mt-1">
                    ⚠️ Under 18 - Parental consent required below
                  </p>
                )}
              </div>
              <div id="email">
                <Label>Email Address *<FieldTooltip text={tips.email?.text || ""} faqLink={tips.email?.faqLink} /></Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  placeholder="your@email.com"
                  className={errors.email ? "border-destructive" : undefined}
                />
                {errors.email && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.email}
                  </p>
                )}
              </div>
              {!userId && (
                <>
                  <div id="password">
                    <Label>Password *<FieldTooltip text={tips.password?.text || ""} faqLink={tips.password?.faqLink} /></Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError("password");
                        clearError("confirmPassword");
                      }}
                      placeholder="Min 8 characters"
                      className={
                        errors.password ? "border-destructive" : undefined
                      }
                    />
                    {errors.password && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>
                  <div id="confirmPassword">
                    <Label>Confirm Password *</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearError("confirmPassword");
                      }}
                      placeholder="Confirm your password"
                      className={
                        errors.confirmPassword
                          ? "border-destructive"
                          : undefined
                      }
                    />
                    {errors.confirmPassword && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </>
              )}
              <div>
                <Label>Phone Number</Label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
            <div>
              <Label className="flex items-center justify-between w-full">
                <span>Residential Address</span>
                <FieldTooltip text={tips.residential_address?.text || "Your address helps us connect you with local resources, events, and community near you."} faqLink={tips.residential_address?.faqLink || "why-address"} />
              </Label>
              <Textarea
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="Street, City, State, ZIP"
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Parental Consent (conditional) */}
        {isMinor && (
          <Card className="border-amber-500/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <Users className="w-5 h-5" /> 3. Parental Consent Required
              </CardTitle>
              <CardDescription>
                Users under 18 require parental/guardian consent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div id="parentName">
                  <Label>Parent/Guardian Full Name *</Label>
                  <Input
                    value={parentName}
                    onChange={(e) => {
                      setParentName(e.target.value);
                      clearError("parentName");
                    }}
                    placeholder="Parent or guardian's full name"
                    className={
                      errors.parentName ? "border-destructive" : undefined
                    }
                  />
                  {errors.parentName && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.parentName}
                    </p>
                  )}
                </div>
                <div id="parentEmail">
                  <Label>Parent/Guardian Email *</Label>
                  <Input
                    type="email"
                    value={parentEmail}
                    onChange={(e) => {
                      setParentEmail(e.target.value);
                      clearError("parentEmail");
                    }}
                    placeholder="parent@email.com"
                    className={
                      errors.parentEmail ? "border-destructive" : undefined
                    }
                  />
                  {errors.parentEmail && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.parentEmail}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Parent/Guardian Phone</Label>
                  <Input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Signed Consent Form</Label>
                  <div className="border-2 border-dashed rounded-lg p-3 text-center">
                    {parentConsentFile ? (
                      <div className="flex flex-col items-center gap-2">
                        {parentConsentPreviewUrl ? (
                          <img
                            src={parentConsentPreviewUrl}
                            alt="Consent form preview"
                            className="max-h-28 w-auto rounded-md border object-contain"
                          />
                        ) : (
                          <FileCheck className="w-5 h-5 text-primary" />
                        )}
                        <span className="text-sm">
                          {parentConsentFile.name}
                        </span>
                      </div>
                    ) : (
                      <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
                    )}
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      id="consent"
                      onChange={(e) =>
                        handleFileUpload(e, setParentConsentFile)
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="mt-2"
                    >
                      <label htmlFor="consent" className="cursor-pointer">
                        {parentConsentFile ? "Change" : "Upload Consent"}
                      </label>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Section 4: Demographic Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5" /> {isMinor ? "4" : "3"}. Demographic
              Profile
            </CardTitle>
            <CardDescription>
              Help us personalize your spiritual journey - "For just as each of
              us has one body with many members..." (1 Cor 12:12)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <Label>Marital Status<FieldTooltip text={tips.marital_status?.text || ""} faqLink={tips.marital_status?.faqLink} /></Label>
                <Select value={maritalStatus} onValueChange={setMaritalStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="separated">Separated</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                    <SelectItem value="unsure">Unsure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Family Status<FieldTooltip text={tips.family_status?.text || ""} faqLink={tips.family_status?.faqLink} /></Label>
                <Select value={familyStatus} onValueChange={setFamilyStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="biological">
                      Biological Family
                    </SelectItem>
                    <SelectItem value="adopted">Adopted</SelectItem>
                    <SelectItem value="fostered">Fostered</SelectItem>
                    <SelectItem value="orphanage">Orphanage</SelectItem>
                    <SelectItem value="sanctuary">Sanctuary</SelectItem>
                    <SelectItem value="marginalized">Marginalized</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Current Life State<FieldTooltip text={tips.current_state?.text || ""} faqLink={tips.current_state?.faqLink} /></Label>
                <Select value={currentState} onValueChange={setCurrentState}>
                  <SelectTrigger>
                    <SelectValue placeholder="How are you?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="thriving">🌟 Thriving</SelectItem>
                    <SelectItem value="persevering">💪 Persevering</SelectItem>
                    <SelectItem value="neutral">⚖️ Neutral</SelectItem>
                    <SelectItem value="challenged">🙏 Challenged</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Can change on each visit
                </p>
              </div>
              <div>
                <Label>Doctrine<FieldTooltip text={tips.doctrine?.text || ""} faqLink={tips.doctrine?.faqLink} /></Label>
                <Select value={doctrine} onValueChange={setDoctrine}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {doctrineLetters.map((letter) => (
                      <SelectGroup key={letter}>
                        <SelectLabel className="text-primary font-bold">{letter}…</SelectLabel>
                        {doctrinesByLetter[letter].map((d) => (
                          <SelectItem
                            key={d}
                            value={d.toLowerCase().replace(/\s+/g, "_")}
                          >
                            {d.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Economic Class<FieldTooltip text={tips.economic_class?.text || ""} faqLink={tips.economic_class?.faqLink} /></Label>
                <Select value={economicClass} onValueChange={setEconomicClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="luxury">💎 Luxury</SelectItem>
                    <SelectItem value="mid_class">🏘️ Mid-Class</SelectItem>
                    <SelectItem value="economic_challenges">
                      🏚️ Economic Challenges
                    </SelectItem>
                    <SelectItem value="homeless">🏕️ Homeless</SelectItem>
                    <SelectItem value="incarcerated">
                      🚪 Incarcerated
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Spiritual Background<FieldTooltip text={tips.spiritual_background?.text || ""} faqLink={tips.spiritual_background?.faqLink} /></Label>
                <Select
                  value={spiritualBackground}
                  onValueChange={setSpiritualBackground}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="christian">✝️ Christian</SelectItem>
                    <SelectItem value="jewish">✡️ Jewish</SelectItem>
                    <SelectItem value="muslim">☪️ Muslim</SelectItem>
                    <SelectItem value="buddhist">☸️ Buddhist</SelectItem>
                    <SelectItem value="hindu">🕉️ Hindu</SelectItem>
                    <SelectItem value="exploring">🔍 Exploring</SelectItem>
                    <SelectItem value="agnostic">❓ Agnostic</SelectItem>
                    <SelectItem value="atheist">Atheist</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nationality<FieldTooltip text={tips.nationality?.text || ""} faqLink={tips.nationality?.faqLink} /></Label>
                <Input
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="Your nationality"
                />
              </div>
            </div>
            <div>
              <Label className="flex items-center justify-between w-full">
                <span>Doctrinal Maturity Level: {maturityLevel[0]}/10</span>
                <FieldTooltip text={tips.maturity_level?.text || "Your spiritual growth stage helps us personalize content and community connections for your journey."} faqLink={tips.maturity_level?.faqLink || "maturity-level"} />
              </Label>
              <p className="text-xs text-muted-foreground mb-2">
                Rate your current state (1-10) — this helps guide your journey
              </p>
              <Slider
                value={maturityLevel}
                onValueChange={setMaturityLevel}
                min={1}
                max={10}
                step={1}
                className={
                  maturityLevel[0] <= 3
                    ? "[&_[role=slider]]:bg-sky-300 [&_span:first-child>span]:bg-sky-200"
                    : maturityLevel[0] <= 6
                    ? "[&_[role=slider]]:bg-amber-400 [&_span:first-child>span]:bg-amber-300"
                    : "[&_[role=slider]]:bg-emerald-500 [&_span:first-child>span]:bg-emerald-400"
                }
              />
              {(() => {
                const levels: Record<number, { emoji: string; title: string; desc: string }> = {
                  1: { emoji: "🧹", title: "DETOX SECULAR", desc: "Purifying soul, toward transformation. When The Church has built the alternative — feature, platform, environment — I will join The Church alternative. Toward transformation." },
                  2: { emoji: "🔍", title: "EXPLORE JESUS", desc: "I will explore walking with Christ Jesus journey." },
                  3: { emoji: "✝️", title: "ACCEPTING JESUS", desc: "Based on my exploration I declare Jesus Christ my Lord and Savior. I repent of my listed sins. I am ready to be baptized — which means to adapt, abandon, and so on." },
                  4: { emoji: "🔥", title: "DELIVERANCE", desc: "I am now walking and receiving full freedom in Christ — every chain and stronghold of soul, broken." },
                  5: { emoji: "🙏", title: "WARRIOR", desc: "I am committed to participate as an engine of this revolution." },
                  6: { emoji: "📢", title: "EVANGELIST", desc: "I will share the Gospel and my testimony of Jesus Christ, leading others to salvation." },
                  7: { emoji: "🤝", title: "BUILDER", desc: "I actively build and serve in spiritual community, sharing life, gifts, and resources with fellow believers. Become father, mother, brother, sister to the orphaned." },
                  8: { emoji: "🌎", title: "INFLUENCER", desc: "I work to transform culture by creating and supporting God-honoring businesses, media, and art." },
                  9: { emoji: "👑", title: "LEAD", desc: "I accept the call to disciple others and provide Godly leadership within the Body Of Christ (BOC)." },
                  10: { emoji: "⚔️", title: "ULTIMATE SURRENDER", desc: "I surrender all. Of life, possessions, relationships — becoming secondary to my total devotion to God's Kingdom. I am the full-time soldier in God's army." },
                };
                const current = levels[maturityLevel[0]];
                const colorClass = maturityLevel[0] <= 3
                  ? "text-sky-400"
                  : maturityLevel[0] <= 6
                  ? "text-amber-500"
                  : "text-emerald-500";
                return current ? (
                  <div className={`mt-3 p-3 rounded-lg border bg-muted/30 transition-all`}>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{current.emoji}</span>
                      <span className={`font-bold text-sm ${colorClass}`}>Level {maturityLevel[0]}: {current.title}</span>
                      <FieldTooltip text={current.desc} faqLink={`maturity-level-${maturityLevel[0]}`} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{current.desc}</p>
                  </div>
                ) : null;
              })()}
              <p className="text-[10px] text-muted-foreground mt-2 italic">+ More Levels: Still to be determined (Stbd). Who knows what God will accomplish through a life fully surrendered to Him?</p>
            </div>
          </CardContent>
        </Card>

        {/* Section 5: Bible Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Book className="w-5 h-5" /> {isMinor ? "5" : "4"}. Bible
              Preferences
            </CardTitle>
            <CardDescription>
              Your faith, your way - You'll be connected to groups based on
              these selections!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Preferred Bible Version<FieldTooltip text={tips.bible_version?.text || ""} faqLink={tips.bible_version?.faqLink} /></Label>
                <Select
                  value={preferredBibleVersion}
                  onValueChange={setPreferredBibleVersion}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select version" />
                  </SelectTrigger>
                  <SelectContent>
                    {bibleVersions.map((v) => (
                      <SelectItem key={v} value={v.split(" - ")[0]}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Can change anytime
                </p>
              </div>
              <div>
                <Label>Reading Style</Label>
                <Select value={readingStyle} onValueChange={setReadingStyle}>
                  <SelectTrigger>
                    <SelectValue placeholder="How do you prefer?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="visual">
                      🎨 Visual (images & infographics)
                    </SelectItem>
                    <SelectItem value="text_only">📜 Text-Focused</SelectItem>
                    <SelectItem value="audio">🎧 Audio</SelectItem>
                    <SelectItem value="mixed">🔄 Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="audio"
                checked={audioBiblePreferred}
                onCheckedChange={(checked) =>
                  setAudioBiblePreferred(checked === true)
                }
              />
              <Label htmlFor="audio">I prefer Audio Bible</Label>
            </div>
            <div>
              <Label>Bible Familiarity: {bibleFamiliarity[0]}/10<FieldTooltip text={tips.bible_familiarity?.text || ""} faqLink={tips.bible_familiarity?.faqLink} /></Label>
              <p className="text-xs text-muted-foreground mb-2">
                1 = New to the Bible, 10 = Very familiar
              </p>
              <Slider
                value={bibleFamiliarity}
                onValueChange={setBibleFamiliarity}
                min={1}
                max={10}
                step={1}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 6: WLB Ratings */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isMinor ? "6" : "5"}. Work-Life Balance Ratings
            </CardTitle>
            <CardDescription>
              Rate your current state in each area (1-10) - this helps guide
              your journey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(wlbRatings).map(([key, value]) => {
                const v = value[0];
                const tierLabel = v <= 3 ? "Beginner" : v <= 6 ? "Growing" : v <= 9 ? "Mature" : "Master";
                const textWeight = v <= 3 ? "font-light" : v <= 6 ? "font-medium" : v <= 9 ? "font-bold" : "font-extrabold";
                const textColor = v <= 3 ? "text-sky-300" : v <= 5 ? "text-sky-500" : v <= 7 ? "text-amber-500" : v <= 9 ? "text-emerald-500" : "text-emerald-700";
                const routeMap: Record<string, string> = {
                  spirit: "/system", soul: "/soulmate", body: "/balance",
                  career: "/career", finance: "/fintech", family: "/community",
                  relatives: "/sphere", acquaintances: "/sphere",
                  advocate: "/voting", environment: "/outdoors",
                };
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <a
                        href={routeMap[key] || "#"}
                        className={`capitalize text-sm ${textWeight} ${textColor} hover:underline cursor-pointer transition-colors`}
                      >
                        {key}
                      </a>
                      <span className={`text-xs ${textWeight} ${textColor}`}>{v}/10 · {tierLabel}</span>
                    </div>
                    <Slider
                      value={value}
                      onValueChange={(val) =>
                        setWlbRatings((prev) => ({ ...prev, [key]: val }))
                      }
                      min={1}
                      max={10}
                      step={1}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Section 7: Platform Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" /> {isMinor ? "7" : "6"}. Better, Safer Security for Better Environment, for Peace of Mind
            </CardTitle>
            <CardDescription>
              Select the platforms and services you're most interested in — each will take you to its landing page later
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-base font-semibold mb-3 block">
                Interested Platforms
              </Label>
              <div className="max-h-[600px] overflow-y-auto border rounded-lg p-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 items-start">
                  {platformCategories.map((cat) => {
                    const hasSubs = cat.sub.length > 0;
                    const isExpanded = expandedCats.includes(cat.name);
                    const toggleExpand = () => {
                      if (!hasSubs) return;
                      setExpandedCats((prev) =>
                        prev.includes(cat.name) ? [] : [cat.name]
                      );
                    };

                    return (
                      <div key={cat.name} className="border rounded-md overflow-hidden bg-card">
                        <div className="flex items-center gap-2 p-2 bg-muted/40">
                          <Checkbox
                            id={`cat-${cat.name}`}
                            className="rounded-none"
                            checked={interestedPlatforms.includes(cat.name)}
                            onCheckedChange={() => togglePlatform(cat.name)}
                          />
                          {hasSubs && (
                            <button
                              type="button"
                              className="text-xs text-muted-foreground hover:text-foreground"
                              onClick={toggleExpand}
                            >
                              {isExpanded ? "▲" : "▼"}
                            </button>
                          )}
                          <a
                            href={cat.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-semibold flex-1 text-primary underline hover:no-underline cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {cat.name}
                          </a>
                        </div>
                        {isExpanded && hasSubs && (
                          <div className="pl-7 pr-2 py-1.5 space-y-1 border-t bg-muted/10">
                            {cat.sub.map((sub) => (
                              <div key={sub} className="flex items-center gap-1.5">
                                <Checkbox
                                  id={`sub-${sub}`}
                                  className="rounded-none h-3.5 w-3.5"
                                  checked={interestedPlatforms.includes(sub)}
                                  onCheckedChange={() => togglePlatform(sub)}
                                />
                                <Label htmlFor={`sub-${sub}`} className="text-[11px] text-muted-foreground cursor-pointer leading-tight">
                                  {sub}
                                </Label>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="pt-2 border-t mt-2">
                  <p className="text-xs text-muted-foreground italic">+ More — Make your suggestion on the platform</p>
                </div>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Service Preference</Label>
                <Select
                  value={servicePreference}
                  onValueChange={setServicePreference}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="How do you prefer?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">🌐 Online Only</SelectItem>
                    <SelectItem value="in_person">🏛️ In-Person Only</SelectItem>
                    <SelectItem value="both">🔄 Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Communication Preference</Label>
                <Select
                  value={communicationPreference}
                  onValueChange={setCommunicationPreference}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="How to contact you?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">📧 Email</SelectItem>
                    <SelectItem value="phone">📱 Phone</SelectItem>
                    <SelectItem value="app">📲 App Notifications</SelectItem>
                    <SelectItem value="all">✅ All</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Page 2: Doctrinal & Faith Questions (Duolingo-style) */}
        <Card className="border-primary/30 bg-gradient-to-r from-green-50/50 to-blue-50/50 dark:from-green-950/10 dark:to-blue-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              😇 {isMinor ? "7" : "6b"}. Doctrinal & Faith Questions
            </CardTitle>
            <CardDescription>
              Tell us about your beliefs, church life, and faith journey — Duolingo style!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => navigate("/register/page-2")}
              className="w-full h-12 text-lg rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white gap-2"
            >
              🚀 Start Faith Questions
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-2">
              Fun, emoji-filled questionnaire — skip what you want, answer what feels right
            </p>
          </CardContent>
        </Card>

        {/* Section 7: Tithe Pledge */}
        <TithePledgeSection sectionNumber={isMinor ? "9" : "7"} />

        {/* Section 8: Soul Pledge */}
        <SoulPledgeSection sectionNumber={isMinor ? "10" : "8"} />

        {/* Submit Button */}
        <Card className="border-primary">
          <CardContent className="pt-6">
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-12 text-lg"
            >
              {loading
                ? "Submitting..."
                : "🌱 Complete Registration & Join the Family"}
            </Button>
            {/* TEMP: skip registration for local landing-page testing — remove before shipping */}
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/v1welcome")}
              className="w-full h-12 text-lg mt-3"
            >
              Skip (test landing)
            </Button>
            <p className="text-center text-sm text-muted-foreground mt-3">
              By registering, you'll be connected to groups, forums, and
              resources based on your selections
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExtendedRegistration;
