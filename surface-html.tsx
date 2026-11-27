import * as React from 'react';
import { Popover, PopoverSurface } from '@fluentui/react-components';

export default function HtmlOnly() {
  return (
    <Popover open inline withArrow={false}>
      <PopoverSurface id="surface" dangerouslySetInnerHTML={{ __html: '<b>Details</b>' }} />
    </Popover>
  );
}
