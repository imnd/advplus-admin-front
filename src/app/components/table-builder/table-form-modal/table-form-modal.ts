import { Component, Input, Output, EventEmitter, TemplateRef, ViewChild } from '@angular/core';
import { Form } from '@/components/form-builder/form/form';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SlotDirective } from '@/directives/slot.directive';

@Component({
  selector: 'app-table-form-modal',
  imports: [Form, SlotDirective],
  templateUrl: './table-form-modal.html',
  styleUrl: './table-form-modal.scss',
})
export class TableFormModal {
  constructor(private modalService: NgbModal) {}

  @Input() apiEndpoint!: string;
  @Input() presets: {} = {};
  @Input() forceValues: {} = {};

  @Output() dataSentSuccess = new EventEmitter<boolean>();

  private modalRef!: NgbModalRef;
  @ViewChild('modal') modalTemplate!: TemplateRef<any>;
  openModal() {
    this.modalRef = this.modalService.open(this.modalTemplate, {
      windowClass: 'modal-slide',
      modalDialogClass: 'ps-xl',
      size: 'xl',
    });
  }

  closeModal () {
    this.modalRef.close();
  }

  resourceId: number | null = null;
  show (id = null) {
    this.resourceId = id
    this.openModal()
  }

  getApiEndpoint () {
    return this.apiEndpoint
  }
}
