import { Component, OnInit } from '@angular/core';
import { Employee, EmployeeService } from '../../services/employee';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule, RouterModule,Navbar],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {
  employees: Employee[] = [];

  alertMessage: string | null = null;
  alertClass: string = '';

  constructor(private empService: EmployeeService) {}

  ngOnInit(): void {
    const nav = history.state;
    if (nav && nav.message) {
      this.alertMessage = nav.message;
      this.alertClass = 'alert-' + nav.type; 
      this.autoClearAlert();
    }

    this.empService.getEmployees().subscribe({
      next: (data) => (this.employees = data),
      error: (err) => {
        console.error(err);
        this.alertMessage = 'Failed to fetch employees!';
        this.alertClass = 'alert-danger';
        this.autoClearAlert();
      }
    });
  }

  // 🔹 DELETE
  delete(id: number): void {
    this.empService.deleteEmployee(id).subscribe({
      next: () => {
        this.employees = this.employees.filter(e => e.id !== id);
        this.alertMessage = 'Employee deleted successfully!';
        this.alertClass = 'alert-danger';
        this.autoClearAlert();
      },
      error: (err) => {
        console.error(err);
        this.alertMessage = 'Error deleting employee!';
        this.alertClass = 'alert-danger';
        this.autoClearAlert();
      }
    });
  }

  edit(id: number): void {
    this.alertMessage = 'Employee updated successfully!';
    this.alertClass = 'alert-warning';
    this.autoClearAlert();
  }

  addEmployee(): void {
    this.alertMessage = 'Employee added successfully!';
    this.alertClass = 'alert-success';
    this.autoClearAlert();
  }

  noChanges(): void {
    this.alertMessage = 'No changes were made!';
    this.alertClass = 'alert-info';
    this.autoClearAlert();
  }

  autoClearAlert(): void {
    setTimeout(() => {
      this.alertMessage = null;
    }, 3000);
  }
}
