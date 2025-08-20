import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";

interface SubscriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubscriptionModal({ open, onOpenChange }: SubscriptionModalProps) {
  const [upiId, setUpiId] = useState("");

  const handlePayment = () => {
    if (!upiId.trim()) {
      alert("Please enter a valid UPI ID");
      return;
    }
    
    // Mock UPI payment
    alert(`Payment processing for UPI ID: ${upiId}\n\nThis is a demo - no actual payment will be processed.`);
    onOpenChange(false);
  };

  const features = [
    "Priority project visibility",
    "Advanced skill matching",
    "Direct company recruitment",
    "Premium badge collection",
    "Enhanced networking tools",
    "Priority support",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upgrade to Campus Member</DialogTitle>
          <DialogDescription>
            Unlock premium features and enhance your college networking experience
          </DialogDescription>
        </DialogHeader>

        <div className="text-center mb-6">
          <div className="text-3xl font-bold text-campus-primary-600 mb-2">₹299</div>
          <div className="text-gray-600">per month</div>
        </div>

        <div className="space-y-4 mb-6">
          <h4 className="font-semibold text-gray-900">Premium Features:</h4>
          <ul className="text-sm text-gray-600 space-y-2">
            {features.map((feature) => (
              <li key={feature} className="flex items-center">
                <Check className="h-4 w-4 text-campus-secondary-500 mr-2 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t pt-6">
          <h4 className="font-semibold text-gray-900 mb-4">Pay with UPI</h4>
          <div className="space-y-3">
            <Input
              type="text"
              placeholder="Enter UPI ID (e.g., student@paytm)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
            <Button 
              onClick={handlePayment}
              className="w-full bg-campus-primary-600 hover:bg-campus-primary-700"
            >
              Pay ₹299 via UPI
            </Button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">Secure payment powered by UPI</p>
            <div className="flex justify-center items-center space-x-2 mt-2">
              <span className="text-xs text-gray-400">Supported:</span>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">PayTM</span>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">GPay</span>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">PhonePe</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
