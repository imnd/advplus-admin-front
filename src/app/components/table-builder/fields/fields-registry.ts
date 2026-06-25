import { Type } from '@angular/core';
import { AvatarField } from './avatar-field/avatar-field';
import { ImageField } from './image-field/image-field';
import { MediaField } from './media-field/media-field';
import { LogoField } from './logo-field/logo-field';

export const fieldsRegistry: Record<string, Type<any>> = {
  TableAvatarField: AvatarField,
  TableImageField: ImageField,
  TableLogoField: LogoField,
  TableMediaField: MediaField,
};
