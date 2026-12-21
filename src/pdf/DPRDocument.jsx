import React, { useState, useEffect, useRef } from 'react';
import { useHospitalStore } from '../store';
import { FileText, Upload, Clock, Search, Filter, AlertTriangle, CheckCircle, Loader2, Download } from 'lucide-react';

export default function DocumentControl({ supabase }) {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const fileInputRef = useRef(null);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (supabase) fetchDocuments();
  }, [supabase]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !supabase) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `policies/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('nabh_documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('nabh_documents')
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from('documents')
        .insert([{
          title: file.name.replace(`.${fileExt}`, ''),
          version: 'v1.0',
          department: 'General Administration', 
          file_url: publicUrl,
          expiry_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0], 
          approval_status: 'Approved'
        }]);

      if (dbError) throw dbError;

      await fetchDocuments();
      alert("Document successfully uploaded and secured.");

    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload document. Please check your Supabase Storage settings.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ""; 
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <FileText className="text-[#D4AF37]" size={36} /> Document <span className="text-[#D4AF37]">Control</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            Centralized SOPs, Versioning, and Audit Trails
          </p>
        </div>
        
        <div>
          <input 
            type="file" 
            accept=".pdf,.doc,.docx" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-[#D4AF37] text-black px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(212,175,55,0.3)] disabled:opacity-50 disabled:hover:scale-100"
          >
            {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} 
            {isUploading ? "Securing File..." : "Upload New SOP"}
          </button>
        </div>
      </div>

      <div className="bg-[#051626] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/5 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 text-white/30" size={18} />
            <input 
              type="text" 
              placeholder="Search policies, departments, or versions..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#010810] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[#D4AF37]/50" 
            />
          </div>
          <button className="px-6 py-3 bg-[#010810] border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/70 flex items-center gap-2 hover:text-white transition-colors">
            <Filter size={14} /> Filter
          </button>
        </div>

        {isLoading ? (
          <div className="p-20 flex flex-col items-center justify-center text-white/30">
            <Loader2 size={32} className="animate-spin mb-4 text-[#D4AF37]" />
            <p className="text-[10px] font-black uppercase tracking-widest">Accessing Secure Vault...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-[#010810]/50 border-b border-white/5 text-[10px] uppercase tracking-widest text-gray-400">
                  <th className="p-6 font-black">Document Details</th>
                  <th className="p-6 font-black">Department</th>
                  <th className="p-6 font-black">Version / Status</th>
                  <th className="p-6 font-black text-right">Action / Validity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-10 text-center text-[10px] font-bold text-white/30 uppercase tracking-widest">
                      No documents found in the vault. Upload your first SOP to begin.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => {
                    const isExpired = new Date(doc.expiry_date) < new Date();
                    const status = isExpired ? 'Expired' : doc.approval_status;

                    return (
                      <tr key={doc.id} className="hover:bg-white/5 transition-colors group">
                        <td className="p-6">
                          <p className="text-sm font-black text-white">{doc.title}</p>
                          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">ID: {doc.id.split('-')[0]}</p>
                        </td>
                        <td className="p-6 text-xs text-white/80 font-bold">{doc.department}</td>
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest">{doc.version}</span>
                            <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${status === 'Approved' ? 'text-emerald-400' : status === 'Expired' ? 'text-red-400' : 'text-amber-400'}`}>
                              {status === 'Approved' ? <CheckCircle size={12}/> : status === 'Expired' ? <AlertTriangle size={12}/> : <Clock size={12}/>} {status}
                            </span>
                          </div>
                        </td>
                        <td className="p-6 text-right flex flex-col items-end justify-center">
                          <p className={`text-xs font-bold mb-2 ${status === 'Expired' ? 'text-red-400' : 'text-white'}`}>Exp: {new Date(doc.expiry_date).toLocaleDateString()}</p>
                          <a 
                            href={doc.file_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-[#D4AF37] hover:text-white uppercase tracking-widest font-black opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Download size={12} /> Download PDF
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}