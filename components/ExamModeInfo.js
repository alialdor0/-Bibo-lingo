import React, { useState } from 'react';
import { MODE_INFO, modeSummary } from '../utils/examModes';
import { Card, Collapsible, Txt } from './UI';

// الفرق بين التدريب والاختبار الموقّت: سطر مختصر ظاهر دائماً، والتفصيل عند الفتح.
export default function ExamModeInfo() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible title="التدريب أم الاختبار الموقّت؟" icon="❔" sub={modeSummary()} open={open} onToggle={() => setOpen(!open)}>
      {['training', 'timed'].map((k) => (
        <Card key={k}>
          <Txt size={17} weight="800">{`${MODE_INFO[k].icon} ${MODE_INFO[k].title}`}</Txt>
          {MODE_INFO[k].points.map((t, i) => <Txt key={i} style={{ marginTop: 2 }}>{`• ${t}`}</Txt>)}
        </Card>
      ))}
    </Collapsible>
  );
}
