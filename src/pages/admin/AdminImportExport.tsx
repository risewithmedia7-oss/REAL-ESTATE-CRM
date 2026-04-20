import { motion } from "framer-motion";

export default function AdminImportExport() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Import/Export</h1>
        <p className="text-muted-foreground">Manage data imports and exports</p>
      </div>

      <div className="bg-card rounded-lg p-6 glass-panel text-center">
        <p className="text-muted-foreground">Coming soon...</p>
      </div>
    </motion.div>
  );
}