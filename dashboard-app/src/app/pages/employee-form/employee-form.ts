import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-employee-form',
  imports: [CommonModule, ReactiveFormsModule, RouterModule,Navbar],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css'
})
export class EmployeeForm {
  form!: FormGroup;
  editMode = false;
  id: number | null = null;

  constructor(
    private fb: FormBuilder,
    private empService: EmployeeService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      fname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    });

    // Check if editing existing employee
    this.id = +this.route.snapshot.paramMap.get('id')!;
    if (this.id) {
      this.editMode = true;
      this.empService.getEmployee(this.id).subscribe(data => {
        this.form.patchValue(data);
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    if (this.editMode) {
      this.empService.updateEmployee(this.id!, this.form.value).subscribe(() => {
        this.router.navigate(['/employee'], { 
          state: { message: 'Employee updated successfully!', type: 'warning' } 
        });
      });
    } else {
      this.empService.addEmployee(this.form.value).subscribe(() => {
        this.router.navigate(['/employee'], { 
          state: { message: 'Employee added successfully!', type: 'success' } 
        });
      });
    }
  }
}
