import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PossibleDuplicate } from '../core/api/api.models';
import { errorMessage } from '../core/api/errors';
import { HmsApi } from '../core/api/hms-api';
import { clean } from '../shared/ui';

@Component({
  selector: 'app-patient-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: ` <section class="dashboard-view patient-registration">
    <a class="back-link" routerLink="/app/patients">← All patients</a>
    <div class="page-heading">
      <div>
        <p class="eyebrow">Patient records</p>
        <h1>Register a patient</h1>
        <p class="dashboard-intro">
          Enter the patient's personal information and an emergency contact.
        </p>
      </div>
    </div>

    @if (duplicates().length) {
      <section class="registration-duplicates" role="alert">
        <div class="registration-duplicates-icon" aria-hidden="true">!</div>
        <div class="registration-duplicates-content">
          <h2>Possible existing patients</h2>
          <p>
            {{ message() || 'These records look similar. Check them before creating a new one.' }}
          </p>
          @for (d of duplicates(); track d.patientId) {
            <a class="registration-duplicate-link" [routerLink]="['/app/patients', d.patientId]">
              <span
                ><strong>{{ d.fullName }}</strong
                ><small
                  >{{ d.dateOfBirth || 'DOB unknown' }} · {{ d.phoneNumber || 'No phone' }}</small
                ></span
              >
              <span aria-hidden="true">View patient →</span>
            </a>
          }
          <button
            class="mini registration-confirm"
            type="button"
            (click)="submit(true)"
            [disabled]="busy()"
          >
            This is a different person — register anyway
          </button>
        </div>
      </section>
    }

    <form
      class="patient-registration-form"
      [formGroup]="form"
      (ngSubmit)="submit(false)"
      novalidate
    >
      <section class="registration-section" aria-labelledby="personal-details-heading">
        <div class="registration-section-heading">
          <span class="registration-step" aria-hidden="true">01</span>
          <div>
            <h2 id="personal-details-heading">Personal details</h2>
            <p>Use the name and date of birth shown on the patient's records.</p>
          </div>
        </div>
        <div class="registration-fields">
          <label class="registration-field">
            First name *
            <input formControlName="firstName" autocomplete="given-name" placeholder="e.g. Ama" />
          </label>
          <label class="registration-field">
            Other names
            <input
              formControlName="otherNames"
              autocomplete="additional-name"
              placeholder="Optional"
            />
          </label>
          <label class="registration-field">
            Last name *
            <input
              formControlName="lastName"
              autocomplete="family-name"
              placeholder="e.g. Mensah"
            />
          </label>
          <label class="registration-field">
            Date of birth *
            <input type="date" formControlName="dateOfBirth" [max]="today" autocomplete="bday" />
          </label>
          <label class="registration-field">
            Gender *
            <select formControlName="gender">
              <option value="">Select gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </label>
          <label class="registration-field">
            Phone number *
            <input
              type="tel"
              formControlName="phoneNumber"
              autocomplete="tel"
              placeholder="e.g. 024 000 0000"
            />
          </label>
          <label class="registration-field registration-field-wide">
            Address
            <input
              formControlName="address"
              autocomplete="street-address"
              placeholder="Street, town or city"
            />
          </label>
          <label class="registration-field">
            NHIS number
            <input formControlName="nhisNumber" placeholder="Optional" />
          </label>
        </div>
      </section>

      <section class="registration-section" aria-labelledby="next-of-kin-heading">
        <div class="registration-section-heading">
          <span class="registration-step" aria-hidden="true">02</span>
          <div>
            <h2 id="next-of-kin-heading">Next of kin</h2>
            <p>Provide someone we can contact in case of an emergency.</p>
          </div>
        </div>
        <div class="registration-fields">
          <label class="registration-field">
            Full name *
            <input
              formControlName="nextOfKinName"
              autocomplete="off"
              placeholder="Next of kin's name"
            />
          </label>
          <label class="registration-field">
            Relationship
            <input formControlName="nextOfKinRelationship" placeholder="e.g. Spouse, parent" />
          </label>
          <label class="registration-field">
            Phone number *
            <input
              type="tel"
              formControlName="nextOfKinPhoneNumber"
              autocomplete="off"
              placeholder="e.g. 024 000 0000"
            />
          </label>
        </div>
      </section>

      @if (form.touched && form.invalid) {
        <p class="form-alert registration-alert" role="alert">
          Complete the fields marked * before saving.
        </p>
      }
      @if (error()) {
        <p class="form-alert registration-alert" role="alert">{{ error() }}</p>
      }
      <div class="registration-actions">
        <span>Fields marked * are required.</span>
        <button class="primary-button registration-submit" type="submit" [disabled]="busy()">
          {{ busy() ? 'Saving…' : 'Register patient' }} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  </section>`,
})
export class PatientRegister {
  private readonly api = inject(HmsApi);
  private readonly router = inject(Router);
  readonly today = new Date().toISOString().slice(0, 10);
  private readonly req = (max = 255) =>
    new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(max)],
    });
  private readonly opt = (max = 255) =>
    new FormControl('', { nonNullable: true, validators: [Validators.maxLength(max)] });

  readonly form = new FormGroup({
    firstName: this.req(),
    otherNames: this.opt(),
    lastName: this.req(),
    dateOfBirth: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    gender: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^(Male|Female)$/i)],
    }),
    phoneNumber: this.req(),
    address: this.opt(),
    nhisNumber: this.opt(50),
    nextOfKinName: this.req(),
    nextOfKinRelationship: this.opt(100),
    nextOfKinPhoneNumber: this.req(30),
  });
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly duplicates = signal<PossibleDuplicate[]>([]);

  submit(confirmDuplicates: boolean): void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    this.busy.set(true);
    this.error.set('');
    const body = {
      ...clean(this.form.getRawValue()),
      ...(confirmDuplicates ? { confirmPossibleDuplicates: true } : {}),
    };
    this.api.registerPatient(body).subscribe({
      next: (r) => {
        this.busy.set(false);
        if (r.registered && r.patient?.patientId) {
          void this.router.navigate(['/app/patients', r.patient.patientId]);
        } else if (r.possibleMatches?.length) {
          this.message.set(r.message ?? '');
          this.duplicates.set(r.possibleMatches);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          this.error.set(r.message || 'The patient could not be registered.');
        }
      },
      error: (e: unknown) => {
        this.error.set(errorMessage(e, 'The patient could not be registered.'));
        this.busy.set(false);
      },
    });
  }
}
