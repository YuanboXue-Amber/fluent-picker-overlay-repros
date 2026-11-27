import * as React from 'react';
import { Popover, PopoverSurface, TeachingPopoverBody } from '@fluentui/react-components';

export default function SurfaceProps() {
  const surfaceOptions = { appearance: 'compact', positioning: { position: 'below' }, id: 'flyout' };
  const bodyOptions = { isTextOnly: true, id: 'hint' };
  return (
    <Popover open inline>
      <PopoverSurface {...surfaceOptions} className={surfaceOptions.appearance}>
        <TeachingPopoverBody {...bodyOptions} className={bodyOptions.isTextOnly ? 'text' : undefined}>
          Example hint
        </TeachingPopoverBody>
      </PopoverSurface>
    </Popover>
  );
}
