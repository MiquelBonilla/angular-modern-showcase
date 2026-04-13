import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { PaginatorComponent } from './paginator.component';

describe('PaginatorComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginatorComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PaginatorComponent);
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('totalPages', 5);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for page navigation, ellipsis display, mobile vs desktop window
});
