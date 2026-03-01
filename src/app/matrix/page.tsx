"use client";

import { MatrixBoard } from "@/components/matrix/matrix-board";

export default function MatrixPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Eisenhower Matrisi
        </h2>
        <p className="text-muted-foreground">
          Görevlerini aciliyet ve önem düzeyine göre önceliklendir. Sürükle-bırak ile görevleri çeyrekler arasında taşı.
        </p>
      </div>

      <MatrixBoard />
    </div>
  );
}
