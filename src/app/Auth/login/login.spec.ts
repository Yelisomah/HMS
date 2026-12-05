import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LoginRequest } from '../../core/api/api.models';
import { AuthService, SessionUser } from '../auth.service';
import { Login } from './login';

describe('Login', () => {
  const user: SessionUser = {
    id: 'user-1',
    username: 'test-user',
    name: 'Test User',
    email: 'test@example.com',
    staffNumber: 'S-001',
    picture: '',
    roles: [],
    role: '',
    mustChangePassword: false,
  };
  let loginRequests: LoginRequest[];

  beforeEach(async () => {
    loginRequests = [];
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            login: (request: LoginRequest) => {
              loginRequests.push(request);
              return of(user);
            },
          },
        },
      ],
    }).compileComponents();
  });

  it('submits email as the username', () => {
    const component = TestBed.createComponent(Login).componentInstance;
    component.form.setValue({ identifier: ' staff@example.com ', password: 'secret' });

    component.submit();

    expect(loginRequests).toEqual([{ username: 'staff@example.com', password: 'secret' }]);
  });

  it('submits a staff ID as the staff number', () => {
    const component = TestBed.createComponent(Login).componentInstance;
    component.form.setValue({ identifier: ' S-001 ', password: 'secret' });

    component.submit();

    expect(loginRequests).toEqual([{ staffNumber: 'S-001', password: 'secret' }]);
  });
});
