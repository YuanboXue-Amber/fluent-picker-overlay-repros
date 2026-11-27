import * as React from 'react';
import { Combobox, Dialog, DialogSurface, DialogTitle, Input, Option, useModalAttributes } from '@fluentui/react-components';

export default function Picker() {
  const [browsing, setBrowsing] = React.useState(false);
  const { modalAttributes } = useModalAttributes({ trapFocus: true });

  return (
    <Dialog defaultOpen>
      <DialogSurface>
        <DialogTitle>Example form</DialogTitle>
        <Combobox
          aria-label="Choose an item"
          inlinePopup
          onOptionSelect={(_, data) => {
            if (data.optionValue === 'browse') setBrowsing(true);
          }}
        >
          <Option value="browse">Browse all items</Option>
        </Combobox>
        {browsing && (
          <section role="dialog" aria-modal="true" aria-label="Browse items" {...modalAttributes}>
            <Input id="search" aria-label="Search items" placeholder="Search items" autoFocus />
          </section>
        )}
        <Input id="next" aria-label="Next field" placeholder="Next field" />
      </DialogSurface>
    </Dialog>
  );
}
