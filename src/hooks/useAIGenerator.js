import { useState } from 'react';
import { useAuth } from './useAuth';
import { v4 as uuidv4 } from 'uuid';

export const useAIGenerator = () => {
  const { session } = useAuth(); // Assuming your auth hook provides the Supabase session
  const [isGenerating, setIsGenerating] = useState(false);
  const [jobId, setJobId] = useState(null);

  const triggerMasterPlan = async (config, nabhData) => {
    setIsGenerating(true);
    // Create a unique key so the user isn't billed twice if they double-click
    const idempotencyKey = uuidv4(); 

    try {
      // 1. Prepare the payload (Simulating an image input if you don't have a canvas yet)
      const payload = {
        imageBase64: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...", // Replace with actual canvas data if applicable
        zone: config.cityTier === 1 ? "metro" : "urban",
        style: "modern-clinical",
        context: {
          beds: config.beds,
          area: nabhData.totalAreaSqFt,
          speciality: config.speciality
        }
      };

      // 2. Call our hardened API route
      const response = await fetch('/api/design/job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
          'Idempotency-Key': idempotencyKey
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to trigger AI Engine');
      }

      setJobId(data.job_id);
      console.log(`✅ [AI_ENGINE]: Job Queued successfully. ID: ${data.job_id}`);
      return data.job_id;

    } catch (error) {
      console.error("❌ [AI_ENGINE_ERROR]:", error.message);
      alert(error.message); // In production, use a toast notification
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return { triggerMasterPlan, isGenerating, jobId };
};