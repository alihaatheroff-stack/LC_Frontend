import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, FileCheck } from "lucide-react";
import { toast } from "sonner";

interface IDVerificationProps {
  onComplete: (data: { idType1: string; file1: File; idType2?: string; file2?: File }) => void;
  onSkip?: () => void;
}

export const IDVerification = ({ onComplete, onSkip }: IDVerificationProps) => {
  const [idType1, setIdType1] = useState<string>("");
  const [file1, setFile1] = useState<File | null>(null);
  const [idType2, setIdType2] = useState<string>("");
  const [file2, setFile2] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState<1 | 2 | null>(null);
  const [manualEntry, setManualEntry] = useState<boolean>(false);
  const [manualId1, setManualId1] = useState({ number: '', issuingState: '', expiryDate: '' });
  const [manualId2, setManualId2] = useState({ number: '', issuingState: '', expiryDate: '' });

  const idTypes = [
    { value: "drivers_license", label: "Driver's License" },
    { value: "state_id", label: "State ID" },
    { value: "passport", label: "Passport" },
    { value: "national_id", label: "National ID" },
    { value: "military_id", label: "Military ID" },
    { value: "other", label: "Other Government ID" },
  ];

  const handleDrag = useCallback((e: React.DragEvent, slot: 1 | 2) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(slot);
    } else if (e.type === "dragleave") {
      setDragActive(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, slot: 1 | 2) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith("image/") || file.type === "application/pdf") {
        if (slot === 1) {
          setFile1(file);
          toast.success("ID document 1 uploaded");
        } else {
          setFile2(file);
          toast.success("ID document 2 uploaded");
        }
      } else {
        toast.error("Please upload an image or PDF file");
      }
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>, slot: 1 | 2) => {
    const files = e.target.files;
    if (files && files[0]) {
      if (slot === 1) {
        setFile1(files[0]);
        toast.success("ID document 1 uploaded");
      } else {
        setFile2(files[0]);
        toast.success("ID document 2 uploaded");
      }
    }
  };

  const handleSubmit = () => {
    if (manualEntry) {
      if (!idType1 || !manualId1.number) {
        toast.error("Please provide at least one form of ID information");
        return;
      }
      // For manual entry, we'll create a text file with the ID info
      const id1Text = `Type: ${idType1}\nNumber: ${manualId1.number}\nIssuing State/Country: ${manualId1.issuingState}\nExpiry: ${manualId1.expiryDate}`;
      const id1Blob = new Blob([id1Text], { type: 'text/plain' });
      const id1File = new File([id1Blob], `id1-manual-${Date.now()}.txt`, { type: 'text/plain' });

      let id2File = undefined;
      if (idType2 && manualId2.number) {
        const id2Text = `Type: ${idType2}\nNumber: ${manualId2.number}\nIssuing State/Country: ${manualId2.issuingState}\nExpiry: ${manualId2.expiryDate}`;
        const id2Blob = new Blob([id2Text], { type: 'text/plain' });
        id2File = new File([id2Blob], `id2-manual-${Date.now()}.txt`, { type: 'text/plain' });
      }

      onComplete({
        idType1,
        file1: id1File,
        idType2: idType2 || undefined,
        file2: id2File,
      });
    } else {
      if (!idType1 || !file1) {
        toast.error("Please upload at least one form of ID");
        return;
      }

      onComplete({
        idType1,
        file1,
        idType2: idType2 || undefined,
        file2: file2 || undefined,
      });
    }
  };

  const renderManualEntry = (slot: 1 | 2) => {
    const manualData = slot === 1 ? manualId1 : manualId2;
    const setManualData = slot === 1 ? setManualId1 : setManualId2;
    const idType = slot === 1 ? idType1 : idType2;
    const setIdType = slot === 1 ? setIdType1 : setIdType2;
    const isRequired = slot === 1;

    return (
      <Card className="p-6 space-y-4">
        <Label className="text-lg font-semibold">
          ID Document {slot} (Manual Entry) {isRequired && <span className="text-destructive">*</span>}
        </Label>

        <Select value={idType} onValueChange={setIdType}>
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

        <div>
          <Label>ID Number {isRequired && <span className="text-destructive">*</span>}</Label>
          <Input
            placeholder="Enter ID number"
            value={manualData.number}
            onChange={(e) => setManualData({ ...manualData, number: e.target.value })}
            required={isRequired}
          />
        </div>

        <div>
          <Label>Issuing State/Country</Label>
          <Input
            placeholder="e.g., California, Texas"
            value={manualData.issuingState}
            onChange={(e) => setManualData({ ...manualData, issuingState: e.target.value })}
          />
        </div>

        <div>
          <Label>Expiry Date</Label>
          <Input
            type="date"
            value={manualData.expiryDate}
            onChange={(e) => setManualData({ ...manualData, expiryDate: e.target.value })}
          />
        </div>
      </Card>
    );
  };

  const renderUploadZone = (slot: 1 | 2) => {
    const file = slot === 1 ? file1 : file2;
    const idType = slot === 1 ? idType1 : idType2;
    const setIdType = slot === 1 ? setIdType1 : setIdType2;
    const setFile = slot === 1 ? setFile1 : setFile2;
    const isRequired = slot === 1;

    return (
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-lg font-semibold">
            ID Document {slot} {isRequired && <span className="text-destructive">*</span>}
          </Label>
          {file && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFile(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        <Select value={idType} onValueChange={setIdType}>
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

        {!file ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive === slot
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25"
            }`}
            onDragEnter={(e) => handleDrag(e, slot)}
            onDragOver={(e) => handleDrag(e, slot)}
            onDragLeave={(e) => handleDrag(e, slot)}
            onDrop={(e) => handleDrop(e, slot)}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-2">
              Drag and drop your ID here, or
            </p>
            <label htmlFor={`file-upload-${slot}`}>
              <Button variant="outline" asChild>
                <span>Browse Files</span>
              </Button>
              <input
                id={`file-upload-${slot}`}
                type="file"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileInput(e, slot)}
              />
            </label>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <FileCheck className="w-8 h-8 text-primary" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Identity Verification</h2>
        <p className="text-muted-foreground">
          {manualEntry ? 'Enter your ID information manually' : 'Upload 2 forms of valid ID for secure platform access'}
        </p>
        <p className="text-xs text-muted-foreground">
          Required for communication features and professional services
        </p>
      </div>

      <div className="flex justify-center gap-2">
        <Button
          variant={!manualEntry ? "default" : "outline"}
          onClick={() => setManualEntry(false)}
          size="sm"
        >
          Upload Files
        </Button>
        <Button
          variant={manualEntry ? "default" : "outline"}
          onClick={() => setManualEntry(true)}
          size="sm"
        >
          Manual Entry
        </Button>
      </div>

      <div className="space-y-4">
        {manualEntry ? (
          <>
            {renderManualEntry(1)}
            {renderManualEntry(2)}
          </>
        ) : (
          <>
            {renderUploadZone(1)}
            {renderUploadZone(2)}
          </>
        )}
      </div>

      <div className="flex gap-4">
        <Button onClick={handleSubmit} className="flex-1" size="lg">
          Complete Verification
        </Button>
        {onSkip && (
          <Button onClick={onSkip} variant="outline" className="flex-1" size="lg">
            Skip for Now
          </Button>
        )}
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Your documents are encrypted and stored securely. They will only be used for verification purposes.
      </p>
    </div>
  );
};