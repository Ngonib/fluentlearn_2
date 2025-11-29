import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();

  if (user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 p-8 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Welcome to FluentLearn</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <LoginForm />
              </TabsContent>

              <TabsContent value="register">
                <RegisterForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="hidden lg:flex flex-1 bg-primary items-center justify-center text-primary-foreground">
        <div className="max-w-2xl mx-auto px-8 text-center">
          <h1 className="text-4xl font-bold mb-6">
            Your Gateway to Educational Excellence
          </h1>
          <p className="text-lg opacity-90">
            Join FluentLearn to access comprehensive study materials, practice tests,
            and personalized learning paths.
          </p>
        </div>
      </div>
    </div>
  );
}

function LoginForm() {
  const { loginMutation } = useAuth();
  const form = useForm({
    defaultValues: {
      username: "",
      password: ""
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Login
        </Button>
      </form>
    </Form>
  );
}

function RegisterForm() {
  const { registerMutation } = useAuth();
  const [role, setRole] = useState<"student" | "teacher">("student");

  // Define the type for our form
  type RegisterFormValues = {
    username: string;
    password: string;
    role: "student" | "teacher";
    displayName: string;
    email: string;
    phoneNumber: string;
    gradeLevel: null | "nursery" | "grade1" | "grade2" | "grade3" | "grade4" | "grade5" | "grade6" | "jss1" | "jss2" | "jss3" | "ss1" | "ss2" | "ss3"
  };

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      role: "student",
      displayName: "",
      email: "",
      phoneNumber: "",
      gradeLevel: null
    }
  });

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === "student" || e.target.value === "teacher") {
      const newRole = e.target.value as "student" | "teacher";
      setRole(newRole);
      form.setValue("role", newRole, { shouldValidate: true });

      // Clear grade level if teacher role is selected
      if (newRole === "teacher") {
        form.setValue("gradeLevel", null, { shouldValidate: true });
      }
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => {
          // Ensure gradeLevel is properly typed
          const formData = {
            ...data,
            role: data.role as "student" | "teacher",
            gradeLevel: data.gradeLevel as null | "nursery" | "grade1" | "grade2" | "grade3" | "grade4" | "grade5" | "grade6" | "jss1" | "jss2" | "jss3" | "ss1" | "ss2" | "ss3"
          };
          registerMutation.mutate(formData);
        })} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="displayName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Display Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input type="email" placeholder="email@example.com" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        {role === "student" && (
          <>
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number (Optional)</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="+234..." {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gradeLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class/Grade Level</FormLabel>
                  <FormControl>
                    <select
                      value={field.value || ""}
                      onChange={(e) => {
                        const value = e.target.value || null;
                        field.onChange(value === "" ? null : value);
                      }}
                      className="w-full p-2 border rounded"
                    >
                      <option value="">Select your class</option>
                      <option value="nursery">Nursery</option>
                      <option value="grade1">Primary 1</option>
                      <option value="grade2">Primary 2</option>
                      <option value="grade3">Primary 3</option>
                      <option value="grade4">Primary 4</option>
                      <option value="grade5">Primary 5</option>
                      <option value="grade6">Primary 6</option>
                      <option value="jss1">JSS 1</option>
                      <option value="jss2">JSS 2</option>
                      <option value="jss3">JSS 3</option>
                      <option value="ss1">SS 1</option>
                      <option value="ss2">SS 2</option>
                      <option value="ss3">SS 3</option>
                    </select>
                  </FormControl>
                </FormItem>
              )}
            />
          </>
        )}

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <FormControl>
                <select
                  {...field}
                  className="w-full p-2 border rounded"
                  onChange={handleRoleChange}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register
        </Button>
      </form>
    </Form>
  );
}